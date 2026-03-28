from pydantic import BaseModel, HttpUrl
from typing import List, Optional, Dict
from datetime import datetime

class ThreatCreate(BaseModel):
    subject: str
    body: str
    sender_email: str
    sender_name: Optional[str] = None
    urls: List[str] = []
    headers: Dict[str, str] = {}

class ThreatResponse(BaseModel):
    id: int
    timestamp: datetime
    verdict: str
    confidence_score: float
    threat_category: str
    sender_email: str
    subject: str
    explainability_json: Optional[Dict] = None
    
    class Config:
        from_attributes = True
