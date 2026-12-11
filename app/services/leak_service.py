
from threading import Lock
from uuid import uuid4
from datetime import datetime, timezone

from fastapi import HTTPException, status

from app.models.leak import (
    LeakReportCreate,
    LeakStatus,
    LeakSeverity,
    LeakStatusUpdate
)
from app.models.user import UserRole
from app.services.paper_service import papers, papers_lock
from app.services.auth_service import get_user


leak_reports = {}
leak_lock = Lock()


def create_leak_report(data: LeakReportCreate, user: dict) -> dict:
    """Create a report for a suspected examination paper leak."""

    with papers_lock:
        paper = papers.get(data.paper_id)

        if not paper:
            raise HTTPException(
                status_code=404,
                detail="Examination paper not found."
            )

    report_id = str(uuid4())

    report = {
        "id": report_id,
        "paper_id": data.paper_id,
        "description": data.description,
        "severity": data.severity,
        "evidence_reference": data.evidence_reference,
        "status": LeakStatus.OPEN,
        "reported_by": user["email"],
        "reported_at": datetime.now(timezone.utc),
        "assigned_investigator": None,
        "investigation_notes": [],
        "resolved_at": None,
        "resolution_summary": None
    }

    with leak_lock:
        leak_reports[report_id] = report

    return report


def get_leak_reports(user: dict) -> list:
    """Return reports visible to the logged-in user."""

    with leak_lock:
        reports = list(leak_reports.values())

        if user["role"] in (UserRole.ADMIN, UserRole.TRUSTEE):
            return reports

        return [
            report for report in reports
            if (
                report["reported_by"] == user["email"]
                or report["assigned_investigator"] == user["email"]
            )
        ]


def get_leak_report(report_id: str, user: dict) -> dict:
    """Return a report only to authorized users."""

    with leak_lock:
        report = leak_reports.get(report_id)

        if not report:
            raise HTTPException(
                status_code=404,
                detail="Leak investigation report not found."
            )

        is_admin_or_trustee = user["role"] in (
            UserRole.ADMIN,
            UserRole.TRUSTEE
        )

        is_reporter = report["reported_by"] == user["email"]

        is_investigator = (
            report["assigned_investigator"] == user["email"]
        )

        if not (is_admin_or_trustee or is_reporter or is_investigator):
            raise HTTPException(
                status_code=403,
                detail="You cannot access this investigation."
            )

        return report


def assign_investigator(
    report_id: str,
    investigator_email: str,
    user: dict
) -> dict:
    """Assign an investigation to a registered invigilator."""

    if user["role"] not in (UserRole.ADMIN, UserRole.TRUSTEE):
        raise HTTPException(
            status_code=403,
            detail="Only Admins and Trustees can assign investigators."
        )

    investigator = get_user(investigator_email)

    if (
        not investigator
        or investigator["role"] != UserRole.INVIGILATOR
    ):
        raise HTTPException(
            status_code=404,
            detail="Registered invigilator account not found."
        )

    with leak_lock:
        report = leak_reports.get(report_id)

        if not report:
            raise HTTPException(
                status_code=404,
                detail="Leak investigation report not found."
            )

        if report["status"] in (
            LeakStatus.RESOLVED,
            LeakStatus.FALSE_ALARM
        ):
            raise HTTPException(
                status_code=400,
                detail="Closed investigations cannot be reassigned."
            )

        report["assigned_investigator"] = investigator["email"]
        report["status"] = LeakStatus.UNDER_INVESTIGATION

        return report


def add_investigation_note(
    report_id: str,
    note: str,
    user: dict
) -> dict:
    """Add a timestamped note to an investigation."""

    with leak_lock:
        report = leak_reports.get(report_id)

        if not report:
            raise HTTPException(
                status_code=404,
                detail="Leak investigation report not found."
            )

        authorized = (
            user["role"] in (UserRole.ADMIN, UserRole.TRUSTEE)
            or report["assigned_investigator"] == user["email"]
        )

        if not authorized:
            raise HTTPException(
                status_code=403,
                detail="You cannot add notes to this investigation."
            )

        if report["status"] in (
            LeakStatus.RESOLVED,
            LeakStatus.FALSE_ALARM
        ):
            raise HTTPException(
                status_code=400,
                detail="Closed investigations cannot be modified."
            )

        report["investigation_notes"].append({
            "note": note,
            "added_by": user["email"],
            "added_at": datetime.now(timezone.utc)
        })

        return report


def update_leak_status(
    report_id: str,
    data: LeakStatusUpdate,
    user: dict
) -> dict:
    """Update an investigation status and record its outcome."""

    if user["role"] not in (UserRole.ADMIN, UserRole.TRUSTEE):
        raise HTTPException(
            status_code=403,
            detail="Only Admins and Trustees can close investigations."
        )

    with leak_lock:
        report = leak_reports.get(report_id)

        if not report:
            raise HTTPException(
                status_code=404,
                detail="Leak investigation report not found."
            )

        if report["status"] in (
            LeakStatus.RESOLVED,
            LeakStatus.FALSE_ALARM
        ):
            raise HTTPException(
                status_code=400,
                detail="This investigation is already closed."
            )

        if data.status == LeakStatus.OPEN:
            raise HTTPException(
                status_code=400,
                detail="An investigation cannot be changed back to open."
            )

        if data.status == LeakStatus.RESOLVED:
            if not data.resolution_summary:
                raise HTTPException(
                    status_code=400,
                    detail="A resolution summary is required."
                )

            report["resolved_at"] = datetime.now(timezone.utc)
            report["resolution_summary"] = data.resolution_summary

        elif data.status == LeakStatus.FALSE_ALARM:
            if not data.resolution_summary:
                raise HTTPException(
                    status_code=400,
                    detail="A reason is required for a false alarm."
                )

            report["resolved_at"] = datetime.now(timezone.utc)
            report["resolution_summary"] = data.resolution_summary

        elif data.status == LeakStatus.UNDER_INVESTIGATION:
            report["resolved_at"] = None
            report["resolution_summary"] = None

        report["status"] = data.status

        return report
