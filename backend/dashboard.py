import os
import secrets
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.security import APIKeyHeader
from sqlalchemy import case, desc, func, select
from sqlalchemy.orm import Session

from database import get_db
from models import LoginAttempt

# Looks for an "X-API-Key" header (and adds an "Authorize" button in /docs)
api_key_header = APIKeyHeader(name="X-API-Key", auto_error=False)


def require_api_key(key: str | None = Depends(api_key_header)):
    expected = os.getenv("DASHBOARD_API_KEY")
    # No key configured on the server -> deny everything (fail closed)
    if not expected or not key:
        raise HTTPException(status_code=401, detail="Unauthorized")
    # compare_digest takes the same time wherever the strings differ,
    # which prevents guessing the key character by character
    if not secrets.compare_digest(key.encode(), expected.encode()):
        raise HTTPException(status_code=401, detail="Unauthorized")


# Every route in this router automatically requires the key
router = APIRouter(
    prefix="/dashboard",
    tags=["dashboard"],
    dependencies=[Depends(require_api_key)],
)


@router.get("/overview")
def overview(db: Session = Depends(get_db)):
    since = datetime.now(timezone.utc) - timedelta(hours=24)
    row = db.execute(
        select(
            func.count().label("total"),
            func.count(func.distinct(LoginAttempt.ip)).label("unique_ips"),
            func.count().filter(LoginAttempt.severity == "High").label("high"),
            func.count().filter(LoginAttempt.created_at >= since).label("last_24h"),
        )
    ).one()
    return {
        "total_events": row.total,
        "unique_sources": row.unique_ips,
        "high_severity": row.high,
        "events_last_24h": row.last_24h,
    }


@router.get("/events")
def events(
    limit: int = Query(10, ge=1, le=200),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
):
    rows = db.scalars(
        select(LoginAttempt)
        .order_by(desc(LoginAttempt.created_at))
        .limit(limit)
        .offset(offset)
    ).all()
    # No credentials here: the table doesn't need them
    return [
        {
            "id": r.id,
            "created_at": r.created_at,
            "ip": r.ip,
            "classification": r.classification,
            "severity": r.severity,
            "country": r.country,
            "city": r.city,
        }
        for r in rows
    ]


@router.get("/map")
def map_points(db: Session = Depends(get_db)):
    # Turn severity into a number so MAX() can pick the worst one per IP
    rank = case(
        (LoginAttempt.severity == "High", 3),
        (LoginAttempt.severity == "Medium", 2),
        else_=1,
    )
    rows = db.execute(
        select(
            LoginAttempt.ip, LoginAttempt.country, LoginAttempt.city,
            LoginAttempt.lat, LoginAttempt.lng,
            func.count().label("count"),
            func.max(rank).label("rank"),
            func.mode().within_group(LoginAttempt.classification).label("attack"),
        )
        .where(LoginAttempt.lat.is_not(None))
        .group_by(
            LoginAttempt.ip, LoginAttempt.country, LoginAttempt.city,
            LoginAttempt.lat, LoginAttempt.lng,
        )
        .order_by(desc("count"))
        .limit(500)
    ).all()
    names = {3: "High", 2: "Medium", 1: "Low"}
    return [
        {
            "ip": r.ip, "country": r.country, "city": r.city,
            "lat": r.lat, "lng": r.lng,
            "count": r.count, "attack": r.attack, "severity": names[r.rank],
        }
        for r in rows
    ]


def _top(db: Session, column, limit: int):
    # GROUP BY the column, count rows per group, biggest first
    rows = db.execute(
        select(column, func.count().label("count"))
        .group_by(column)
        .order_by(desc("count"))
        .limit(limit)
    ).all()
    return [{"value": r[0], "count": r.count} for r in rows]


@router.get("/stats/top-usernames")
def top_usernames(limit: int = Query(10, ge=1, le=100), db: Session = Depends(get_db)):
    return _top(db, LoginAttempt.username, limit)


@router.get("/stats/top-passwords")
def top_passwords(limit: int = Query(10, ge=1, le=100), db: Session = Depends(get_db)):
    return _top(db, LoginAttempt.password, limit)


@router.get("/stats/top-ips")
def top_ips(limit: int = Query(10, ge=1, le=100), db: Session = Depends(get_db)):
    return _top(db, LoginAttempt.ip, limit)


@router.get("/stats/per-day")
def per_day(days: int = Query(30, ge=1, le=365), db: Session = Depends(get_db)):
    since = datetime.now(timezone.utc) - timedelta(days=days)
    day = func.date_trunc("day", LoginAttempt.created_at).label("day")
    rows = db.execute(
        select(day, func.count().label("count"))
        .where(LoginAttempt.created_at >= since)
        .group_by(day)
        .order_by(day)
    ).all()
    return [{"day": r.day, "count": r.count} for r in rows]