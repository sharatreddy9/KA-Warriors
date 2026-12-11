
import jwt

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from app.models.user import UserCreate, UserLogin
from app.services.auth_service import (
    register_user,
    login_user,
    get_user
)
from app.security.auth import decode_access_token


router = APIRouter(
    prefix="/api/v1/auth",
    tags=["Authentication"]
)

security = HTTPBearer()


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(data: UserCreate):
    return register_user(data)


@router.post("/login")
def login(data: UserLogin):
    return login_user(data.email, data.password)


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    try:
        payload = decode_access_token(credentials.credentials)
        email = payload.get("sub")

        if not email:
            raise HTTPException(
                status_code=401,
                detail="Invalid authentication token."
            )

        user = get_user(email)

        if not user or not user["is_active"]:
            raise HTTPException(
                status_code=401,
                detail="User not found or inactive."
            )

        return user

    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token."
        )


@router.get("/me")
def current_user(user: dict = Depends(get_current_user)):
    return user
