
from fastapi import APIRouter, Depends

from app.models.risk import RiskAnalysisResponse
from app.models.user import UserRole

from app.security.permissions import require_roles

from app.services.risk_service import analyze_paper_risk


router = APIRouter(
    prefix="/api/v1/risk",
    tags=["AI Leak Risk Detection"]
)


@router.get(
    "/{paper_id}",
    response_model=RiskAnalysisResponse
)
def analyze_risk(
    paper_id: str,
    user: dict = Depends(
        require_roles(
            UserRole.ADMIN,
            UserRole.TRUSTEE,
            UserRole.EXAMINER
        )
    )
):
    return analyze_paper_risk(paper_id, user)
