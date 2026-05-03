from datetime import datetime, timedelta, timezone
import sqlite3

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from passlib.hash import bcrypt
from jose import jwt, JWTError

from ..db import get_db
from ..config import get_settings
from ..models import LoginRequest, LoginResponse, User

router = APIRouter()
bearer_scheme = HTTPBearer(auto_error=False)


@router.post("/login", response_model=LoginResponse)
def login(
    body: LoginRequest,
    db: sqlite3.Connection = Depends(get_db),
):
    row = db.execute(
        "SELECT id, username, password_hash, full_name, persona, badge_number FROM Users WHERE username=?",
        (body.username,),
    ).fetchone()
    if not row or not bcrypt.verify(body.password, row["password_hash"]):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid credentials")

    settings = get_settings()
    expires = datetime.now(timezone.utc) + timedelta(hours=settings.jwt_ttl_hours)
    token = jwt.encode(
        {"sub": row["username"], "persona": row["persona"], "exp": expires},
        settings.jwt_secret,
        algorithm=settings.jwt_alg,
    )
    return LoginResponse(
        token=token,
        user=User(
            id=row["id"],
            username=row["username"],
            full_name=row["full_name"],
            persona=row["persona"],
            badge_number=row["badge_number"],
        ),
    )


def current_user(
    creds: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: sqlite3.Connection = Depends(get_db),
) -> User:
    if creds is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Missing token")
    settings = get_settings()
    try:
        payload = jwt.decode(creds.credentials, settings.jwt_secret, algorithms=[settings.jwt_alg])
    except JWTError:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid token")

    row = db.execute(
        "SELECT id, username, full_name, persona, badge_number FROM Users WHERE username=?",
        (payload.get("sub"),),
    ).fetchone()
    if not row:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "User not found")
    return User(
        id=row["id"],
        username=row["username"],
        full_name=row["full_name"],
        persona=row["persona"],
        badge_number=row["badge_number"],
    )


@router.get("/me", response_model=User)
def me(user: User = Depends(current_user)):
    return user
