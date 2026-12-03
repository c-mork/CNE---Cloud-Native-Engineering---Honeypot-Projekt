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

    webdriver: bool | None = None
    hardware_concurrency: int | None = Field(default=None, ge=0, le=1024)
    device_memory: float | None = Field(default=None, ge=0, le=1024)
    color_depth: int | None = Field(default=None, ge=0, le=64)
    pixel_ratio: float | None = Field(default=None, ge=0, le=20)
    platform: str | None = Field(default=None, max_length=64)
    languages: str | None = Field(default=None, max_length=200)
    referrer: str | None = Field(default=None, max_length=300)
    key_count: int | None = Field(default=None, ge=0, le=100_000)
    paste_count: int | None = Field(default=None, ge=0, le=100_000)
    mouse_moves: int | None = Field(default=None, ge=0, le=10_000_000)
    tab_hidden_count: int | None = Field(default=None, ge=0, le=100_000)
    avg_key_interval_ms: int | None = Field(default=None, ge=0, le=600_000)
    ms_to_first_input: int | None = Field(default=None, ge=0, le=86_400_000)
    trap_filled: bool | None = None
    ms_since_login_open: int | None = Field(default=None, ge=0, le=86_400_000)

    @field_validator("timezone", "language", "platform", "languages", "referrer")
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
