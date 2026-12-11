
from datetime import datetime
from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field, model_validator

class PaperStatus(str, Enum):
    DRAFT = "draft"
    GENERATED = "generated"
    APPROVED = "approved"
    REJECTED = "rejected"

class DifficultyDistribution(BaseModel):
    easy: int = Field(default=30, ge=0, le=100)
    medium: int = Field(default=50, ge=0, le=100)
    hard: int = Field(default=20, ge=0, le=100)

    @model_validator(mode="after")
    def validate_distribution(self):
        if self.easy + self.medium + self.hard != 100:
            raise ValueError(
                "Difficulty distribution must total 100%."
            )
        return self

class PaperCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=150)
    subject: str = Field(..., min_length=2, max_length=100)

    total_marks: float = Field(..., gt=0, le=500)
    total_questions: int = Field(..., gt=0, le=100)

    difficulty: DifficultyDistribution = Field(
        default_factory=DifficultyDistribution
    )

class PaperResponse(BaseModel):
    id: str
    title: str
    subject: str
    total_marks: float
    total_questions: int
    questions: list[dict]
    status: PaperStatus
    created_by: str
    created_at: datetime

    approved_by: Optional[str] = None
    approved_at: Optional[datetime] = None
    rejection_reason: Optional[str] = None