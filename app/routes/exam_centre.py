
from fastapi import APIRouter, Depends, status

from app.models.exam_centre import (
    ExamCentreCreate,
    ExamCentreUpdate,
    ExamCentreResponse
)

from app.models.user import UserRole
from app.security.permissions import require_roles

from app.services.exam_centre_service import (
    create_exam_centre,
    get_exam_centres,
    get_exam_centre,
    update_exam_centre,
    deactivate_exam_centre
)


router = APIRouter(
    prefix="/api/v1/exam-centres",
    tags=["Exam Centre Management"]
)


@router.post(
    "",
    response_model=ExamCentreResponse,
    status_code=status.HTTP_201_CREATED
)
def register_centre(
    data: ExamCentreCreate,
    user: dict = Depends(require_roles(UserRole.ADMIN))
):
    return create_exam_centre(data, user)


@router.get(
    "",
    response_model=list[ExamCentreResponse]
)
def list_centres(
    user: dict = Depends(require_roles(UserRole.ADMIN))
):
    return get_exam_centres()


@router.get(
    "/{centre_id}",
    response_model=ExamCentreResponse
)
def retrieve_centre(
    centre_id: str,
    user: dict = Depends(require_roles(UserRole.ADMIN))
):
    return get_exam_centre(centre_id)


@router.put(
    "/{centre_id}",
    response_model=ExamCentreResponse
)
def edit_centre(
    centre_id: str,
    data: ExamCentreUpdate,
    user: dict = Depends(require_roles(UserRole.ADMIN))
):
    return update_exam_centre(centre_id, data, user)


@router.patch("/{centre_id}/deactivate")
def deactivate_centre(
    centre_id: str,
    user: dict = Depends(require_roles(UserRole.ADMIN))
):
    return deactivate_exam_centre(centre_id, user)
