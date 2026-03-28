from sqlalchemy import Column, Integer, String, Float, DateTime, Text, JSON
from datetime import datetime
from app.core.database import Base

class EmailThreat(Base):
    __tablename__ = "email_threats"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
    sender_email = Column(String, index=True)
    subject = Column(String)
    verdict = Column(String, index=True) # e.g. 'phishing', 'safe', 'suspicious'
    confidence_score = Column(Float)
    threat_category = Column(String) # e.g., 'Credential Theft', 'Malware'
    explainability_json = Column(JSON) # JSON dump of the explainability signals
    raw_headers = Column(Text)
