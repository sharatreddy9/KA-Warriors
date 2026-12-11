
from fastapi import APIRouter, HTTPException, status

from app.models.audit import (
    AuditRecordCreate,
    AuditRecordResponse,
    AuditVerificationResponse,
    AuditStatsResponse
)

from app.services.audit_service import audit_service


router = APIRouter(
    prefix="/api/v1/audit",
    tags=["Audit Trail"]
)


@router.post(
    "",
    response_model=AuditRecordResponse,
    status_code=status.HTTP_201_CREATED
)
def create_audit_record(data: AuditRecordCreate):
    try:
        record = audit_service.add_record(
            actor=data.actor,
            activity=data.activity,
            description=data.description
        )

        return record

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


@router.get("")
def get_audit_records():
    return {
        "records": audit_service.get_records()
    }


@router.get(
    "/stats",
    response_model=AuditStatsResponse
)
def get_audit_stats():
    return audit_service.get_stats()


@router.post(
    "/verify",
    response_model=AuditVerificationResponse
)
def verify_audit_records():
    return audit_service.verify_records()
