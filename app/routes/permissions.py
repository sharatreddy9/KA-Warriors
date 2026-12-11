
from fastapi import APIRouter, Depends

from app.models.user import UserRole
from app.security.permissions import require_roles


router = APIRouter(
    prefix="/api/v1/permissions",
    tags=["Role Permissions"]
)


@router.get("/admin")
def admin_access(
    user: dict = Depends(require_roles(UserRole.ADMIN))
):
    return {
        "message": "Welcome Admin! You have admin access.",
        "user": user["email"],
        "role": user["role"]
    }


@router.get("/examiner")
def examiner_access(
    user: dict = Depends(require_roles(UserRole.EXAMINER))
):
    return {
        "message": "Welcome Examiner! You have examiner access.",
        "user": user["email"],
        "role": user["role"]
    }


@router.get("/trustee")
def trustee_access(
    user: dict = Depends(require_roles(UserRole.TRUSTEE))
):
    return {
        "message": "Welcome Trustee! You have trustee access.",
        "user": user["email"],
        "role": user["role"]
    }


@router.get("/invigilator")
def invigilator_access(
    user: dict = Depends(require_roles(UserRole.INVIGILATOR))
):
    return {
        "message": "Welcome Invigilator! You have invigilator access.",
        "user": user["email"],
        "role": user["role"]
    }
