
from threading import Lock
from uuid import uuid4
from datetime import datetime, timedelta, timezone

from fastapi import HTTPException, status

from app.models.offline import (
    OfflineAccessCreate,
    OfflineAccessStatus,
    OfflineSyncCreate,
    SyncStatus
)
from app.models.user import UserRole
from app.services.paper_service import papers, papers_lock
from app.services.auth_service import get_user


offline_accesses = {}
offline_sync_records = {}

offline_lock = Lock()


def create_offline_access(data: OfflineAccessCreate, user: dict) -> dict:
    """Grant offline access to an existing invigilator."""

    if user["role"] not in (UserRole.ADMIN, UserRole.TRUSTEE):
        raise HTTPException(
            status_code=403,
            detail="Only Admins and Trustees can grant offline access."
        )

    invigilator = get_user(data.invigilator_email)

    if not invigilator or invigilator["role"] != UserRole.INVIGILATOR:
        raise HTTPException(
            status_code=404,
            detail="Registered invigilator account not found."
        )

    with papers_lock:
        paper = papers.get(data.paper_id)

        if not paper:
            raise HTTPException(
                status_code=404,
                detail="Examination paper not found."
            )

        if paper["status"] != "approved" and getattr(
            paper["status"], "value", None
        ) != "approved":
            raise HTTPException(
                status_code=403,
                detail="Only approved papers can be accessed offline."
            )

    access_id = str(uuid4())
    now = datetime.now(timezone.utc)

    access = {
        "id": access_id,
        "paper_id": data.paper_id,
        "device_id": data.device_id,
        "assigned_to": invigilator["email"],
        "status": OfflineAccessStatus.ACTIVE,
        "created_at": now,
        "expires_at": now + timedelta(hours=data.expires_in_hours)
    }

    with offline_lock:
        offline_accesses[access_id] = access

    return access


def get_offline_access(access_id: str, user: dict) -> dict:
    """Verify ownership and expiry of offline access."""

    with offline_lock:
        access = offline_accesses.get(access_id)

        if not access:
            raise HTTPException(
                status_code=404,
                detail="Offline access record not found."
            )

        if access["assigned_to"] != user["email"]:
            raise HTTPException(
                status_code=403,
                detail="You are not authorized to use this access."
            )

        if access["status"] != OfflineAccessStatus.ACTIVE:
            raise HTTPException(
                status_code=403,
                detail="Offline access is not active."
            )

        if datetime.now(timezone.utc) >= access["expires_at"]:
            access["status"] = OfflineAccessStatus.EXPIRED

            raise HTTPException(
                status_code=403,
                detail="Offline access has expired."
            )

        return access


def revoke_offline_access(access_id: str, user: dict) -> dict:
    """Allow Admins and Trustees to revoke offline access."""

    if user["role"] not in (UserRole.ADMIN, UserRole.TRUSTEE):
        raise HTTPException(
            status_code=403,
            detail="Only Admins and Trustees can revoke offline access."
        )

    with offline_lock:
        access = offline_accesses.get(access_id)

        if not access:
            raise HTTPException(
                status_code=404,
                detail="Offline access record not found."
            )

        if access["status"] != OfflineAccessStatus.ACTIVE:
            raise HTTPException(
                status_code=400,
                detail="Only active access can be revoked."
            )

        access["status"] = OfflineAccessStatus.REVOKED

        return {
            "message": "Offline access revoked successfully.",
            "access_id": access_id,
            "status": access["status"]
        }


def sync_offline_activity(data: OfflineSyncCreate, user: dict) -> dict:
    """Record activity after the authorized device reconnects."""

    access = get_offline_access(data.access_id, user)

    if data.device_id != access["device_id"]:
        raise HTTPException(
            status_code=403,
            detail="This device is not authorized."
        )

    if data.event_time.tzinfo is None:
        raise HTTPException(
            status_code=400,
            detail="Event time must include a timezone."
        )

    sync_id = str(uuid4())

    record = {
        "id": sync_id,
        "access_id": data.access_id,
        "device_id": data.device_id,
        "activity": data.activity,
        "event_time": data.event_time,
        "synced_at": datetime.now(timezone.utc),
        "status": SyncStatus.SYNCED
    }

    with offline_lock:
        offline_sync_records[sync_id] = record

    return record


def get_sync_records(user: dict) -> list:
    """Return sync records belonging to the logged-in invigilator."""

    with offline_lock:
        allowed_access_ids = {
            access_id
            for access_id, access in offline_accesses.items()
            if access["assigned_to"] == user["email"]
        }

        return [
            record
            for record in offline_sync_records.values()
            if record["access_id"] in allowed_access_ids
        ]
