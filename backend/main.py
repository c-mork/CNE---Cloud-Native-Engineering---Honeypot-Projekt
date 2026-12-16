import os
from classifier import classify
from geo import lookup
from fastapi import Depends, FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from dashboard import router as dashboard_router
# injects fresh database session
from database import get_db
from models import LoginAttempt
# makes fastAPI parse and validate the JSON body
from schemas import LoginAttemptIn

ENV = os.getenv("APP_ENV", "dev")

app = FastAPI(title=f"Cloud Native Honeypot ({ENV})")
app.include_router(dashboard_router)


# Browsers block JS from calling an API on a different origin unless the API explicitly allows it. Only list own frontends here!
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174"],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "X-API-Key"],
)


@app.get("/health")
def health():
    return {
        "status": "ok",
        "environment": ENV
    }

# Dont trust first Ip
def get_client_ip(request: Request) -> str:
    # Behind a proxy (Cloud Run), request.client is the proxy, not the attacker. The proxy puts the original address in the X-Forwarded-For header.
    xff = request.headers.get("x-forwarded-for")
    if xff:
        return xff.split(",")[0].strip()[:45]
    return request.client.host if request.client else "unknown"


@app.post("/ingest/login")
def ingest_login(
    data: LoginAttemptIn,
    request: Request,
    db: Session = Depends(get_db),
):
    print("=== LOGIN ENDPOINT CALLED ===")

    try:
        # Compute these once, so each value is used in the row below
        ip = get_client_ip(request)
        classification, severity = classify(data.username, data.password)
        geo = lookup(ip)   # {"country": ..., "city": ..., "lat": ..., "lng": ...}

        attempt = LoginAttempt(
            ip=ip,
            user_agent=request.headers.get("user-agent", "")[:512],
            username=data.username,
            password=data.password,
            session_id=data.session_id,
            classification=classification,
            severity=severity,
            country=geo["country"],
            city=geo["city"],
            lat=geo["lat"],
            lng=geo["lng"],
            extra={
                "x_forwarded_for": request.headers.get("x-forwarded-for"),
                "accept_language": request.headers.get("accept-language", "")[:200],
                "client": data.client.model_dump() if data.client else None,
            },
        )

        print("Creating database entry...")

        db.add(attempt)   # stage the new row
        db.commit()       # actually write it to Postgres
        db.refresh(attempt)

        print("=== DATABASE ENTRY SUCCESSFULLY CREATED ===")
        print("ID:", attempt.id, "|", classification, severity, "|", geo["country"])

    except Exception as e:
        db.rollback()
        print("=== DATABASE ERROR ===")
        print(repr(e))
        raise

    # Always answer like a normal failed login, never reveal the logging
    return {"success": False, "message": "Invalid username or password"}