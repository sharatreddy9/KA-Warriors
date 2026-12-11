
from threading import Lock

from fastapi import HTTPException, status

from app.models.user import UserCreate, UserRole
from app.security.auth import (
    hash_password,
    verify_password,
    create_access_token
)


# Temporary storage until MongoDB is connected
users = {}
users_lock = Lock()


def register_user(data: UserCreate) -> dict:
    email = data.email.lower()

    with users_lock:
        if email in users:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Email is already registered."
            )

        user = {
            "id": str(len(users) + 1),
            "full_name": data.full_name,
            "email": email,
            "hashed_password": hash_password(data.password),
            "role": UserRole.EXAMINER,
            "is_active": True
        }

        users[email] = user

    return {
        "id": user["id"],
        "full_name": user["full_name"],
        "email": user["email"],
        "role": user["role"],
        "is_active": user["is_active"]
    }


def login_user(email: str, password: str) -> dict:
    email = email.lower()

    with users_lock:
        user = users.get(email)

        if not user or not verify_password(
            password,
            user["hashed_password"]
        ):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password."
            )

        if not user["is_active"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Account is inactive."
            )

        token = create_access_token({
            "sub": user["email"],
            "role": user["role"].value
        })

    return {
        "access_token": token,
        "token_type": "bearer"
    }


def get_user(email: str):
    with users_lock:
        user = users.get(email.lower())

        if not user:
            return None

        return {
            "id": user["id"],
            "full_name": user["full_name"],
            "email": user["email"],
            "role": user["role"],
            "is_active": user["is_active"]
        }
