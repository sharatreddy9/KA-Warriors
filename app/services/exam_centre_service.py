
from threading import Lock
from uuid import uuid4
from datetime import datetime, timezone

from fastapi import HTTPException, status

from app.models.exam_centre import (
    ExamCentreCreate,
    ExamCentreUpdate
)


exam_centres = {}
exam_centres_lock = Lock()


def create_exam_centre(
    data: ExamCentreCreate,
    user: dict
) -> dict:

    centre_id = str(uuid4())

    centre = {
        "id": centre_id,
        **data.model_dump(),
        "is_active": True,
        "created_by": user["email"],
        "created_at": datetime.now(timezone.utc)
    }

    with exam_centres_lock:
        exam_centres[centre_id] = centre

    return centre


def get_exam_centres() -> list:

    with exam_centres_lock:
        return list(exam_centres.values())


def get_exam_centre(centre_id: str) -> dict:

    with exam_centres_lock:
        centre = exam_centres.get(centre_id)

        if not centre:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Examination centre not found."
            )

        return centre


def update_exam_centre(
    centre_id: str,
    data: ExamCentreUpdate,
    user: dict
) -> dict:

    with exam_centres_lock:
        centre = exam_centres.get(centre_id)

        if not centre:
            raise HTTPException(
                status_code=404,
                detail="Examination centre not found."
            )

        if centre["created_by"] != user["email"]:
            raise HTTPException(
                status_code=403,
                detail="You cannot update this examination centre."
            )

        centre.update(data.model_dump())

        return centre


def deactivate_exam_centre(
    centre_id: str,
    user: dict
) -> dict:

    with exam_centres_lock:
        centre = exam_centres.get(centre_id)

        if not centre:
            raise HTTPException(
                status_code=404,
                detail="Examination centre not found."
            )

        if centre["created_by"] != user["email"]:
            raise HTTPException(
                status_code=403,
                detail="You cannot deactivate this examination centre."
            )

        centre["is_active"] = False

        return {
            "message": "Examination centre deactivated successfully.",
            "centre_id": centre_id,
            "is_active": False
        }
