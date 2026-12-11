
from fastapi import APIRouter, Depends, HTTPException, status

from app.models.question import QuestionCreate, QuestionResponse
from app.models.user import UserRole
from app.security.permissions import require_roles
from app.services.question_service import (
    add_question,
    get_questions,
    get_question,
    update_question,
    delete_question
)

router = APIRouter(
    prefix="/api/v1/questions",
    tags=["Question Bank"]
)


@router.post(
    "",
    response_model=QuestionResponse,
    status_code=status.HTTP_201_CREATED
)
def create_question(
    data: QuestionCreate,
    user: dict = Depends(require_roles(UserRole.EXAMINER))
):
    return add_question(data, user)


@router.get("", response_model=list[QuestionResponse])
def list_questions(
    subject: str = None,
    topic: str = None,
    difficulty: str = None,
    user: dict = Depends(require_roles(UserRole.EXAMINER))
):
    return get_questions(subject, topic, difficulty)


@router.get("/{question_id}", response_model=QuestionResponse)
def retrieve_question(
    question_id: str,
    user: dict = Depends(require_roles(UserRole.EXAMINER))
):
    return get_question(question_id)


@router.put("/{question_id}", response_model=QuestionResponse)
def edit_question(
    question_id: str,
    data: QuestionCreate,
    user: dict = Depends(require_roles(UserRole.EXAMINER))
):
    existing = get_question(question_id)

    if existing["created_by"] != user["email"]:
        raise HTTPException(
            status_code=403,
            detail="You can only update questions you created."
        )

    return update_question(question_id, data)


@router.delete("/{question_id}")
def remove_question(
    question_id: str,
    user: dict = Depends(require_roles(UserRole.EXAMINER))
):
    existing = get_question(question_id)

    if existing["created_by"] != user["email"]:
        raise HTTPException(
            status_code=403,
            detail="You can only delete questions you created."
        )

    return delete_question(question_id)
