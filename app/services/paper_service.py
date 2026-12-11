
from threading import Lock
from uuid import uuid4
from datetime import datetime, timezone
import random

from fastapi import HTTPException, status

from app.models.paper import PaperCreate, PaperStatus
from app.services.question_service import questions, questions_lock


papers = {}
papers_lock = Lock()


def generate_paper(data: PaperCreate, user: dict) -> dict:

    with questions_lock:
        available_questions = list(questions.values())

    available_questions = [
        q for q in available_questions
        if q["subject"].lower() == data.subject.lower()
    ]

    if not available_questions:
        raise HTTPException(
            status_code=404,
            detail="No questions found for this subject."
        )

    easy_questions = [
        q for q in available_questions
        if q["difficulty"].value == "easy"
    ]

    medium_questions = [
        q for q in available_questions
        if q["difficulty"].value == "medium"
    ]

    hard_questions = [
        q for q in available_questions
        if q["difficulty"].value == "hard"
    ]

    distribution = data.difficulty

    easy_count = round(
        data.total_questions * distribution.easy / 100
    )

    medium_count = round(
        data.total_questions * distribution.medium / 100
    )

    hard_count = data.total_questions - easy_count - medium_count

    if len(easy_questions) < easy_count:
        raise HTTPException(
            status_code=400,
            detail="Not enough easy questions available."
        )

    if len(medium_questions) < medium_count:
        raise HTTPException(
            status_code=400,
            detail="Not enough medium questions available."
        )

    if len(hard_questions) < hard_count:
        raise HTTPException(
            status_code=400,
            detail="Not enough hard questions available."
        )

    selected_questions = (
        random.sample(easy_questions, easy_count)
        + random.sample(medium_questions, medium_count)
        + random.sample(hard_questions, hard_count)
    )

    random.shuffle(selected_questions)

    calculated_marks = sum(
        q["marks"] for q in selected_questions
    )

    if abs(calculated_marks - data.total_marks) > 0.001:
        raise HTTPException(
            status_code=400,
            detail=(
                f"Selected questions total {calculated_marks} marks, "
                f"but requested marks are {data.total_marks}."
            )
        )

    paper_id = str(uuid4())

    paper = {
        "id": paper_id,
        "title": data.title,
        "subject": data.subject,
        "total_marks": data.total_marks,
        "total_questions": data.total_questions,
        "questions": selected_questions,
        "status": PaperStatus.GENERATED,
        "created_by": user["email"],
        "created_at": datetime.now(timezone.utc)
    }

    with papers_lock:
        papers[paper_id] = paper

    return paper


def get_papers(user: dict) -> list:
    """Return only papers created by the logged-in examiner."""

    with papers_lock:
        return [
            paper for paper in papers.values()
            if paper["created_by"] == user["email"]
        ]


def get_paper(paper_id: str, user: dict) -> dict:
    """Allow access only to the paper owner."""

    with papers_lock:
        paper = papers.get(paper_id)

        if not paper:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Examination paper not found."
            )

        if paper["created_by"] != user["email"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You are not authorized to access this paper."
            )

        return paper



def get_all_papers_for_trustee() -> list:
    """Allow trustees to view all generated papers."""

    with papers_lock:
        return list(papers.values())


def approve_paper(paper_id: str, trustee: dict) -> dict:
    """Approve a generated examination paper."""

    with papers_lock:
        paper = papers.get(paper_id)

        if not paper:
            raise HTTPException(
                status_code=404,
                detail="Examination paper not found."
            )

        if paper["status"] != PaperStatus.GENERATED:
            raise HTTPException(
                status_code=400,
                detail="Only generated papers can be approved."
            )

        paper["status"] = PaperStatus.APPROVED
        paper["approved_by"] = trustee["email"]
        paper["approved_at"] = datetime.now(timezone.utc)
        paper["rejection_reason"] = None

        return paper


def reject_paper(
    paper_id: str,
    trustee: dict,
    reason: str
) -> dict:
    """Reject a generated examination paper with a reason."""

    with papers_lock:
        paper = papers.get(paper_id)

        if not paper:
            raise HTTPException(
                status_code=404,
                detail="Examination paper not found."
            )

        if paper["status"] != PaperStatus.GENERATED:
            raise HTTPException(
                status_code=400,
                detail="Only generated papers can be rejected."
            )

        paper["status"] = PaperStatus.REJECTED
        paper["approved_by"] = trustee["email"]
        paper["approved_at"] = datetime.now(timezone.utc)
        paper["rejection_reason"] = reason

        return paper

