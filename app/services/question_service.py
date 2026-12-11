
from threading import Lock
from uuid import uuid4
from datetime import datetime, timezone

from fastapi import HTTPException, status

from app.models.question import QuestionCreate


questions = {}
questions_lock = Lock()


def add_question(data: QuestionCreate, user: dict) -> dict:
    question_id = str(uuid4())

    question = {
        "id": question_id,
        **data.model_dump(),
        "created_by": user["email"],
        "created_at": datetime.now(timezone.utc)
    }

    with questions_lock:
        questions[question_id] = question

    return question


def get_questions(
    subject: str = None,
    topic: str = None,
    difficulty: str = None
) -> list:

    with questions_lock:
        result = list(questions.values())

    if subject:
        result = [
            q for q in result
            if q["subject"].lower() == subject.lower()
        ]

    if topic:
        result = [
            q for q in result
            if q["topic"].lower() == topic.lower()
        ]

    if difficulty:
        result = [
            q for q in result
            if q["difficulty"].value == difficulty.lower()
        ]

    return result


def get_question(question_id: str) -> dict:
    with questions_lock:
        question = questions.get(question_id)

        if not question:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Question not found."
            )

        return question


def update_question(
    question_id: str,
    data: QuestionCreate
) -> dict:

    with questions_lock:
        if question_id not in questions:
            raise HTTPException(
                status_code=404,
                detail="Question not found."
            )

        existing = questions[question_id]

        updated = {
            **existing,
            **data.model_dump()
        }

        questions[question_id] = updated

        return updated


def delete_question(question_id: str) -> dict:

    with questions_lock:
        if question_id not in questions:
            raise HTTPException(
                status_code=404,
                detail="Question not found."
            )

        del questions[question_id]

    return {
        "message": "Question deleted successfully."
    }
