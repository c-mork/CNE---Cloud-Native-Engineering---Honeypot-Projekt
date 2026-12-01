import os
from pathlib import Path
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker
from sqlalchemy.engine import make_url

# Load environment variables from the project-root .env.neon file (local only; in Docker/Cloud Run the variables are already set in the environment)
PROJECT_ROOT = Path(__file__).resolve().parent.parent

load_dotenv(PROJECT_ROOT / ".env.neon", override=True)


def build_database_url() -> str:
    # ----- Cloud mode: one complete URL (e.g. from Neon) -----
    url = os.getenv("DATABASE_URL")
    if url:
        # Add the driver name so SQLAlchemy uses psycopg (v3)
        if url.startswith("postgres://"):
            url = url.replace("postgres://", "postgresql+psycopg://", 1)
        elif url.startswith("postgresql://"):
            url = url.replace("postgresql://", "postgresql+psycopg://", 1)
        return url

    # ----- Local mode: build the URL from separate variables -----
    user = os.getenv("DB_USER", "admin")
    password = os.getenv("DB_PASSWORD")
    host = os.getenv("DB_HOST", "localhost")
    port = os.getenv("DB_PORT", "5432")
    name = os.getenv("DB_NAME", "honeypot")

    if not password:
        raise RuntimeError("Set DATABASE_URL, or DB_PASSWORD for local mode")

    return f"postgresql+psycopg://{user}:{password}@{host}:{port}/{name}"


DATABASE_URL = build_database_url()
print(f"Connecting to database host: {make_url(DATABASE_URL).host}", flush=True)

# Creates the SQLAlchemy database engine
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    # Neon pauses idle databases; the first connection after a pause
    # can take a second or two, so 5 seconds was too tight
    connect_args={"connect_timeout": 15, "prepare_threshold": None},
    pool_recycle=300,
)

# Configures the session factory
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)


# Base class for all ORM models
class Base(DeclarativeBase):
    pass


# Gives each request its own database session and always closes it afterward
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()