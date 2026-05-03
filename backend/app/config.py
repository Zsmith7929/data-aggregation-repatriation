import os
from functools import lru_cache
from pydantic import BaseModel

class Settings(BaseModel):
    jwt_secret: str = os.getenv("JWT_SECRET", "dev-only-not-secret-change-me")
    jwt_alg: str = "HS256"
    jwt_ttl_hours: int = 12
    cors_origins: list[str] = [o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")]
    demo_officer_pw: str = os.getenv("DEMO_OFFICER_PW", "demo")
    demo_analyst_pw: str = os.getenv("DEMO_ANALYST_PW", "demo")
    demo_captain_pw: str = os.getenv("DEMO_CAPTAIN_PW", "demo")

@lru_cache
def get_settings() -> Settings:
    return Settings()
