from fastapi import FastAPI

from app.database import check_database_connection

from app.routes.audit_trail import router as audit_router
from app.routes.auth import router as auth_router
from app.routes.permissions import router as permissions_router
from app.routes.question import router as question_router
from app.routes.paper import router as paper_router
from app.routes.trustee import router as trustee_router
from app.routes.exam_centre import router as exam_centre_router
from app.routes.offline import router as offline_router
from app.routes.leak import router as leak_router
from app.routes.risk import router as risk_router


app = FastAPI(
    title="GHOST PAPER API",
    description="Secure Examination Ecosystem Backend",
    version="1.0.0"
)


@app.on_event("startup")
def startup_event():
    if not check_database_connection():
        raise RuntimeError("MongoDB connection failed!")


app.include_router(audit_router)
app.include_router(auth_router)
app.include_router(permissions_router)
app.include_router(question_router)
app.include_router(paper_router)
app.include_router(trustee_router)
app.include_router(exam_centre_router)
app.include_router(offline_router)
app.include_router(leak_router)
app.include_router(risk_router)


@app.get("/")
def home():
    return {
        "message": "GHOST PAPER backend is running!"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }