
from fastapi import APIRouter, Depends, status

from app.models.leak import (
    LeakReportCreate,
    LeakReportResponse,
    InvestigationNoteCreate,
    InvestigatorAssignRequest,
    LeakStatusUpdate
)

from app.models.user import UserRole
from app.security.permissions import require_roles

from app.services.leak_service import (
    create_leak_report,
    get_leak_reports,
    get_leak_report,
    assign_investigator,
    add_investigation_note,
    update_leak_status
)


router = APIRouter(
    prefix="/api/v1/leaks",
    tags=["Leak Investigation"]
)


@router.post(
    "",
    response_model=LeakReportResponse,
    status_code=status.HTTP_201_CREATED
)
def report_leak(
    data: LeakReportCreate,
    user: dict = Depends(
        require_roles(
            UserRole.ADMIN,
            UserRole.TRUSTEE,
            UserRole.EXAMINER,
            UserRole.INVIGILATOR
        )
    )
):
    return create_leak_report(data, user)


@router.get(
    "",
    response_model=list[LeakReportResponse]
)
def list_leak_reports(
    user: dict = Depends(
        require_roles(
            UserRole.ADMIN,
            UserRole.TRUSTEE,
            UserRole.EXAMINER,
            UserRole.INVIGILATOR
        )
    )
):
    return get_leak_reports(user)


@router.get(
    "/{report_id}",
    response_model=LeakReportResponse
)
def retrieve_leak_report(
    report_id: str,
    user: dict = Depends(
        require_roles(
            UserRole.ADMIN,
            UserRole.TRUSTEE,
            UserRole.EXAMINER,
            UserRole.INVIGILATOR
        )
    )
):
    return get_leak_report(report_id, user)


@router.post(
    "/{report_id}/assign",
    response_model=LeakReportResponse
)
def assign_leak_investigator(
    report_id: str,
    data: InvestigatorAssignRequest,
    user: dict = Depends(
        require_roles(UserRole.ADMIN, UserRole.TRUSTEE)
    )
):
    return assign_investigator(
        report_id,
        data.investigator_email,
        user
    )


@router.post(
    "/{report_id}/notes",
    response_model=LeakReportResponse
)
def add_leak_investigation_note(
    report_id: str,
    data: InvestigationNoteCreate,
    user: dict = Depends(
        require_roles(
            UserRole.ADMIN,
            UserRole.TRUSTEE,
            UserRole.INVIGILATOR
        )
    )
):
    return add_investigation_note(
        report_id,
        data.note,
        user
    )


@router.patch(
    "/{report_id}/status",
    response_model=LeakReportResponse
)
def change_leak_status(
    report_id: str,
    data: LeakStatusUpdate,
    user: dict = Depends(
        require_roles(UserRole.ADMIN, UserRole.TRUSTEE)
    )
):
    return update_leak_status(
        report_id,
        data,
        user
    )
