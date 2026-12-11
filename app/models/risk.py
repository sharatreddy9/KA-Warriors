
from enum import Enum

from pydantic import BaseModel

class RiskLevel(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"

class RiskAnalysisResponse(BaseModel):
    paper_id: str
    risk_score: int
    risk_level: RiskLevel
    total_reports: int
    high_severity_reports: int
    evidence_reports: int
    recommendations: list[str]
    analysis_summary: str