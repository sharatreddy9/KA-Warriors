
from datetime import datetime, timezone
from typing import Optional

from pydantic import BaseModel, Field, ConfigDict


class AuditRecordCreate(BaseModel):
    """Data received when creating an audit record."""

    actor: str = Field(..., min_length=1, max_length=100)
    activity: str = Field(..., min_length=1, max_length=100)
    description: str = Field(..., min_length=1, max_length=1000)


class AuditRecordResponse(BaseModel):
    """Audit record returned by the backend."""

    id: str
    actor: str
    activity: str
    description: str
    time: datetime
    previousHash: str
    hash: str
    integrity: str = "RECORDED"


class AuditVerificationResponse(BaseModel):
    """Result of audit integrity verification."""

    valid: bool
    total_records: int
    verified_records: int
    integrity_issues: int
    message: str


class AuditStatsResponse(BaseModel):
    """Audit dashboard statistics."""

    total_records: int
    verified_records: int
    integrity_issues: int
