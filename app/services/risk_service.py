
from fastapi import HTTPException

from app.models.risk import RiskLevel
from app.models.user import UserRole

from app.services.paper_service import papers, papers_lock
from app.services.leak_service import leak_reports, leak_lock


def analyze_paper_risk(paper_id: str, user: dict) -> dict:
    """Calculate an explainable leak risk score for an examination paper."""

    # Check whether the paper exists and whether the user can access it.
    with papers_lock:
        paper = papers.get(paper_id)

        if not paper:
            raise HTTPException(
                status_code=404,
                detail="Examination paper not found."
            )

        is_admin_or_trustee = user["role"] in (
            UserRole.ADMIN,
            UserRole.TRUSTEE
        )

        if (
            not is_admin_or_trustee
            and paper["created_by"] != user["email"]
        ):
            raise HTTPException(
                status_code=403,
                detail="You cannot analyze this examination paper."
            )

    # Collect leak reports associated with this paper.
    with leak_lock:
        related_reports = [
            report
            for report in leak_reports.values()
            if report["paper_id"] == paper_id
        ]

    total_reports = len(related_reports)

    high_severity_reports = 0
    evidence_reports = 0
    risk_score = 0

    severity_points = {
        "low": 5,
        "medium": 10,
        "high": 20,
        "critical": 30
    }

    for report in related_reports:

        severity = report["severity"].value

        risk_score += severity_points.get(severity, 0)

        if severity in ("high", "critical"):
            high_severity_reports += 1

        if report["evidence_reference"]:
            evidence_reports += 1
            risk_score += 10

    # Keep the score within 0 to 100.
    risk_score = min(risk_score, 100)

    # Determine the risk category.
    if risk_score >= 75:
        risk_level = RiskLevel.CRITICAL

    elif risk_score >= 50:
        risk_level = RiskLevel.HIGH

    elif risk_score >= 25:
        risk_level = RiskLevel.MEDIUM

    else:
        risk_level = RiskLevel.LOW

    # Generate recommendations.
    recommendations = []

    if total_reports == 0:
        recommendations.append(
            "No leak reports are currently recorded for this paper."
        )

    if high_severity_reports > 0:
        recommendations.append(
            "Prioritize investigation of high-severity incidents."
        )

    if evidence_reports > 0:
        recommendations.append(
            "Review submitted evidence references securely."
        )

    if risk_level in (RiskLevel.HIGH, RiskLevel.CRITICAL):
        recommendations.append(
            "Notify authorized examination security administrators."
        )

    if risk_level == RiskLevel.CRITICAL:
        recommendations.append(
            "Consider immediate security review before examination."
        )

    if risk_level in (RiskLevel.LOW, RiskLevel.MEDIUM):
        recommendations.append(
            "Continue monitoring and review new incident reports."
        )

    analysis_summary = (
        f"Paper has a {risk_level.value} risk level with a score "
        f"of {risk_score}/100. "
        f"{total_reports} leak report(s) were analyzed."
    )

    return {
        "paper_id": paper_id,
        "risk_score": risk_score,
        "risk_level": risk_level,
        "total_reports": total_reports,
        "high_severity_reports": high_severity_reports,
        "evidence_reports": evidence_reports,
        "recommendations": recommendations,
        "analysis_summary": analysis_summary
    }
