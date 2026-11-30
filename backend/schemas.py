from uuid import UUID
from pydantic import BaseModel, Field, field_validator


class ClientInfo(BaseModel):
    screen_w: int | None = Field(default=None, ge=0, le=20000)
    screen_h: int | None = Field(default=None, ge=0, le=20000)
    viewport_w: int | None = Field(default=None, ge=0, le=20000)
    viewport_h: int | None = Field(default=None, ge=0, le=20000)
    timezone: str | None = Field(default=None, max_length=64)
    language: str | None = Field(default=None, max_length=35)
    touch: bool | None = None
    ms_on_page: int | None = Field(default=None, ge=0, le=86_400_000)


    @field_validator("timezone", "language")
    @classmethod
    def strip_null_bytes(cls, value: str | None) -> str | None:
        return value.replace("\x00", "") if value else value


class LoginAttemptIn(BaseModel):
    username: str = Field(max_length=256)
    password: str = Field(max_length=256)
    session_id: UUID | None = None
    client: ClientInfo | None = None

    # Postgres rejects null bytes in text, remove them before saving -- added with claude ai
    @field_validator("username", "password")
    @classmethod
    def strip_null_bytes(cls, value: str) -> str:
        return value.replace("\x00", "")
