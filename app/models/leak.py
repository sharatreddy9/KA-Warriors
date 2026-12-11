
from datetime import datetime
from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field


class LeakStatus(str, Enum):
    OPEN = "open"
    UNDER_INVESTIGATION = "under_investigation"
    RESOLVED = "resolved"
    FALSE_ALARM = "false_alarm"


class LeakSeverity(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


class LeakReportCreate(BaseModel):
    paper_id: str = Field(..., min_length=1)
    description: str = Field(
        ...,
        min_length=10,
        max_length=2000
    )
    severity: LeakSeverity = LeakSeverity.MEDIUM

    # This is a storage reference, not a local file path.
    evidence_reference: Optional[str] = Field(
        default=None,
        max_length=500
    )


class InvestigationNoteCreate(BaseModel):
    note: str = Field(
        ...,
        min_length=5,
        max_length=2000
    )


class InvestigatorAssignRequest(BaseModel):
    investigator_email: str


class LeakReportResponse(BaseModel):
    id: str
    paper_id: str
    description: str
    severity: LeakSeverity
    evidence_reference: Optional[str] = None
    status: LeakStatus
    reported_by: str
    reported_at: datetime
    assigned_investigator: Optional[str] = None
    investigation_notes: list[dict] = []
    resolved_at: Optional[datetime] = None
    resolution_summary: Optional[str] = None


class LeakStatusUpdate(BaseModel):
    status: LeakStatus
    resolution_summary: Optional[str] = Field(
        default=None,
        min_length=5,
        max_length=1000
    )
