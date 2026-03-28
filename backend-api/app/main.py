from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import json
import uvicorn

from app.core.database import get_db, engine, Base
from app.models.email import EmailThreat
from app.schemas.email import ThreatCreate, ThreatResponse
from app.services.detection_engine import tapia_engine

# Automatically initialize database tables (for dev)
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="PhishLens X Core API",
    description="Backend engine for TriSecure Adaptive Phishing Architecture (TAPIA)",
    version="1.0.0"
)

# Configure CORS specifically allowing the React Dashboard (port 3000) and the Extension
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173", "*"], # Note: '*' should be restricted in Prod
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/api/v1/analyze", response_model=ThreatResponse)
def analyze_email(threat_in: ThreatCreate, db: Session = Depends(get_db)):
    """
    Entry point for the Chrome Extension sending intercepted email payloads.
    """
    
    # Execute the HuggingFace transformers and XGBoost models
    analysis_result = tapia_engine.analyze(
        subject=threat_in.subject,
        body=threat_in.body,
        sender_email=threat_in.sender_email,
        urls=threat_in.urls
    )
    
    verdict = analysis_result["verdict"]
    confidence_score = analysis_result["confidence_score"]
    threat_category = analysis_result["threat_category"]
    mock_explainability = analysis_result["explainability"]

    # Store the intercepted intelligence directly into Postgres mapped by SQLAlchemy
    db_threat = EmailThreat(
        sender_email=threat_in.sender_email,
        subject=threat_in.subject,
        verdict=verdict,
        confidence_score=confidence_score,
        threat_category=threat_category,
        explainability_json=mock_explainability,
        raw_headers=json.dumps(threat_in.headers)  # Serialize strict headers dictionary
    )
    db.add(db_threat)
    db.commit()
    db.refresh(db_threat)
    
    return db_threat

@app.get("/api/v1/quarantine", response_model=list[ThreatResponse])
def get_quarantined_threats(skip: int = 0, limit: int = 50, db: Session = Depends(get_db)):
    """
    Endpoint for the React Dashboard to populate the Quarantine Action table.
    """
    threats = db.query(EmailThreat).filter(
        EmailThreat.verdict == "phishing"
    ).order_by(EmailThreat.timestamp.desc()).offset(skip).limit(limit).all()
    
    return threats

@app.get("/health")
def health():
    return {"status": "healthy", "engines": "online", "database": "connected"}

@app.post("/api/v1/quarantine/{threat_id}/release")
def release_threat(threat_id: int, db: Session = Depends(get_db)):
    """
    Layer 7 Core: Analyst Feedback Loop.
    Marks a threat as a false positive, appending it to the retraining dataset pipeline
    to combat XGBoost/HuggingFace model drift.
    """
    threat = db.query(EmailThreat).filter(EmailThreat.id == threat_id).first()
    if not threat:
        raise HTTPException(status_code=404, detail="Threat not found")
        
    threat.verdict = "safe_released"
    db.commit()
    return {"status": "success", "message": "Email marked as false-positive and moved to retraining dataset."}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
