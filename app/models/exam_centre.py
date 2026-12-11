
from datetime import datetime, timezone
from pydantic import BaseModel, Field, EmailStr


class ExamCentreCreate(BaseModel):
    centre_name: str = Field(..., min_length=3, max_length=150)
    address: str = Field(..., min_length=5, max_length=500)
    city: str = Field(..., min_length=2, max_length=100)
    state: str = Field(..., min_length=2, max_length=100)

    contact_person: str = Field(..., min_length=2, max_length=100)
    contact_email: EmailStr
    contact_phone: str = Field(..., min_length=10, max_length=15)

    seating_capacity: int = Field(..., gt=0, le=10000)


class ExamCentreUpdate(BaseModel):
    centre_name: str = Field(..., min_length=3, max_length=150)
    address: str = Field(..., min_length=5, max_length=500)
    city: str = Field(..., min_length=2, max_length=100)
    state: str = Field(..., min_length=2, max_length=100)

    contact_person: str = Field(..., min_length=2, max_length=100)
    contact_email: EmailStr
    contact_phone: str = Field(..., min_length=10, max_length=15)

    seating_capacity: int = Field(..., gt=0, le=10000)


class ExamCentreResponse(BaseModel):
    id: str
    centre_name: str
    address: str
    city: str
    state: str
    contact_person: str
    contact_email: EmailStr
    contact_phone: str
    seating_capacity: int
    is_active: bool
    created_by: str
    created_at: datetime
