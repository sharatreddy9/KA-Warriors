
from datetime import datetime, timezone
from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field, model_validator


class QuestionType(str, Enum):
    MCQ = "mcq"
    DESCRIPTIVE = "descriptive"


class Difficulty(str, Enum):
    EASY = "easy"
    MEDIUM = "medium"
    HARD = "hard"


class QuestionCreate(BaseModel):
    subject: str = Field(..., min_length=2, max_length=100)
    topic: str = Field(..., min_length=2, max_length=100)

    question_text: str = Field(
        ..., min_length=5, max_length=2000
    )

    question_type: QuestionType
    difficulty: Difficulty

    marks: float = Field(..., gt=0, le=100)

    options: Optional[list[str]] = None
    correct_answer: Optional[str] = None
    explanation: Optional[str] = Field(
        default=None, max_length=1000
    )

    @model_validator(mode="after")
    def validate_question(self):
        if self.question_type == QuestionType.MCQ:
            if not self.options or len(self.options) < 2:
                raise ValueError(
                    "MCQ questions must have at least two options."
                )

            if not self.correct_answer:
                raise ValueError(
                    "MCQ questions must have a correct answer."
                )

            if self.correct_answer not in self.options:
                raise ValueError(
                    "Correct answer must match one of the options."
                )

        return self


class QuestionResponse(BaseModel):
    id: str
    subject: str
    topic: str
    question_text: str
    question_type: QuestionType
    difficulty: Difficulty
    marks: float
    options: Optional[list[str]] = None
    correct_answer: Optional[str] = None
    explanation: Optional[str] = None
    created_by: str
    created_at: datetime
