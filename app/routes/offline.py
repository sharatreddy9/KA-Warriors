
from fastapi import APIRouter, Depends, status

from app.models.offline import (
    OfflineAccessCreate,
    OfflineAccessResponse,
    OfflineSyncCreate,
    OfflineSyncResponse
)

from app.models.user import UserRole
from app.security.permissions import require_roles

from app.services.offline_service import (
    create_offline_access,
    get_offline_access,
    revoke_offline_access,
    sync_offline_activity,
    get_sync_records
)


router = APIRouter(
    prefix="/api/v1/offline",
    tags=["Offline Access"]
)


@router.post(
    "/grant",
    response_model=OfflineAccessResponse,
    status_code=status.HTTP_201_CREATED
)
def grant_access(
    data: OfflineAccessCreate,
    user: dict = Depends(
        require_roles(UserRole.ADMIN, UserRole.TRUSTEE)
    )
):
    return create_offline_access(data, user)


@router.get(
    "/access/{access_id}",
    response_model=OfflineAccessResponse
)
def check_access(
    access_id: str,
    user: dict = Depends(
        require_roles(UserRole.INVIGILATOR)
    )
):
    return get_offline_access(access_id, user)


@router.post("/access/{access_id}/revoke")
def revoke_access(
    access_id: str,
    user: dict = Depends(
        require_roles(UserRole.ADMIN, UserRole.TRUSTEE)
    )
):
    return revoke_offline_access(access_id, user)


@router.post(
    "/sync",
    response_model=OfflineSyncResponse,
    status_code=status.HTTP_201_CREATED
)
def synchronize_activity(
    data: OfflineSyncCreate,
    user: dict = Depends(
        require_roles(UserRole.INVIGILATOR)
    )
):
    return sync_offline_activity(data, user)


@router.get(
    "/sync",
    response_model=list[OfflineSyncResponse]
)
def view_sync_records(
    user: dict = Depends(
        require_roles(UserRole.INVIGILATOR)
    )
):
    return get_sync_records(user)
