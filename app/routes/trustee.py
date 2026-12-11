
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.models.user import UserRole
from app.models.paper import PaperResponse
from app.security.permissions import require_roles

from app.services.paper_service import (
    get_all_papers_for_trustee,
    approve_paper,
    reject_paper
)

router = APIRouter(
    prefix="/api/v1/trustee",
    tags=["Trustee Approval"]
)

class PaperRejectionRequest(BaseModel):
    reason: str = Field(
        ...,
        min_length=5,
        max_length=500
    )

@router.get(
    "/papers",
    response_model=list[PaperResponse]
)
def view_all_papers(
    trustee: dict = Depends(
        require_roles(UserRole.TRUSTEE)
    )
):
    return get_all_papers_for_trustee()

@router.post(
    "/papers/{paper_id}/approve",
    response_model=PaperResponse
)
def approve_exam_paper(
    paper_id: str,
    trustee: dict = Depends(
        require_roles(UserRole.TRUSTEE)
    )
):
    return approve_paper(paper_id, trustee)

@router.post(
    "/papers/{paper_id}/reject",
    response_model=PaperResponse
)
def reject_exam_paper(
    paper_id: str,
    data: PaperRejectionRequest,
    trustee: dict = Depends(
        require_roles(UserRole.TRUSTEE)
    )
):
    return reject_paper(
        paper_id,
        trustee,
        data.reason
    )