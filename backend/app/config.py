from functools import lru_cache
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    jwt_secret: str = "dev-only-not-secret-change-me"
    jwt_alg: str = "HS256"
    jwt_ttl_hours: int = 12
    cors_origins_raw: str = Field(default="http://localhost:3000", alias="CORS_ORIGINS")
    demo_officer_pw: str = "demo"
    demo_analyst_pw: str = "demo"
    demo_captain_pw: str = "demo"

    @property
    def cors_origins(self) -> list[str]:
        return [o.strip() for o in self.cors_origins_raw.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
