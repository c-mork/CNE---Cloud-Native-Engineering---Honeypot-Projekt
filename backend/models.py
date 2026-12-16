import uuid

from datetime import datetime

from sqlalchemy import DateTime, Float, Uuid, String, func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from database import Base

class LoginAttempt(Base):
    __tablename__ = "login_attempts"

    id: Mapped[int] = mapped_column(primary_key=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    ip: Mapped[str] = mapped_column(String(45))
    user_agent: Mapped[str | None] = mapped_column(String(512))
    username: Mapped[str] = mapped_column(String(256))
    password: Mapped[str] = mapped_column(String(256))
    session_id: Mapped[uuid.UUID | None] = mapped_column(Uuid)

    # New: computed by the server when the attempt is saved
    classification: Mapped[str] = mapped_column(String(40), server_default="Login Attempt")
    severity: Mapped[str] = mapped_column(String(10), server_default="Low")
    country: Mapped[str | None] = mapped_column(String(100))
    city: Mapped[str | None] = mapped_column(String(100))
    lat: Mapped[float | None] = mapped_column(Float)
    lng: Mapped[float | None] = mapped_column(Float)

    extra: Mapped[dict | None] = mapped_column(JSONB)
