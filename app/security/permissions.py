from fastapi import Depends, HTTPException, status

from app.models.user import UserRole
from app.routes.auth import get_current_user


def require_roles(*allowed_roles: UserRole):

    def role_checker(user: dict = Depends(get_current_user)):

        user_role = user["role"]

        if user_role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to access this resource."
            )

        return user

    return role_checker