
from datetime import datetime
from enum import Enum
from pydantic import BaseModel, Field, EmailStr


class OfflineAccessStatus(str, Enum):
    ACTIVE = "active"
    EXPIRED = "expired"
    REVOKED = "revoked"


class SyncStatus(str, Enum):
    PENDING = "pending"
    SYNCED = "synced"
    FAILED = "failed"


class OfflineAccessCreate(BaseModel):
    paper_id: str = Field(..., min_length=1)
    invigilator_email: EmailStr
    device_id: str = Field(..., min_length=3, max_length=150)
    expires_in_hours: int = Field(default=24, ge=1, le=72)


class OfflineAccessResponse(BaseModel):
    id: str
    paper_id: str
    device_id: str
    assigned_to: str
    status: OfflineAccessStatus
    created_at: datetime
    expires_at: datetime


class OfflineSyncCreate(BaseModel):
    access_id: str = Field(..., min_length=1)
    device_id: str = Field(..., min_length=3, max_length=150)
    activity: str = Field(..., min_length=3, max_length=500)
    event_time: datetime


class OfflineSyncResponse(BaseModel):
    id: str
    access_id: str
    device_id: str
    activity: str
    event_time: datetime
    synced_at: datetime | None = None
    status: SyncStatus
