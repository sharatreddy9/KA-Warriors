
from fastapi import APIRouter, Depends, status

from app.models.paper import PaperCreate, PaperResponse
from app.models.user import UserRole
from app.security.permissions import require_roles

from app.services.paper_service import (
    generate_paper,
    get_papers,
    get_paper
)

router = APIRouter(
    prefix="/api/v1/papers",
    tags=["Paper Generator"]
)


@router.post(
    "/generate",
    response_model=PaperResponse,
    status_code=status.HTTP_201_CREATED
)
def create_paper(
    data: PaperCreate,
    user: dict = Depends(require_roles(UserRole.EXAMINER))
):
    return generate_paper(data, user)


@router.get(
    "",
    response_model=list[PaperResponse]
)
def list_papers(
    user: dict = Depends(require_roles(UserRole.EXAMINER))
):
    return get_papers(user)


@router.get(
    "/{paper_id}",
    response_model=PaperResponse
)
def retrieve_paper(
    paper_id: str,
    user: dict = Depends(require_roles(UserRole.EXAMINER))
):
    return get_paper(paper_id, user)
