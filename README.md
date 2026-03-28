# PhishLens X
> **Intelligent phishing defense for modern email ecosystems.**

PhishLens X is an API-first intelligent phishing detection system built on a multi-engine architecture called TAPIA (TriSecure Adaptive Phishing Intelligence Architecture). Unlike standard standalone models that only classify email text, this system combines transformer-based language understanding, URL intelligence, sender anomaly detection, explainable AI, and extension-level deployment support for real-world email integration.

## Architecture: TAPIA
**TriSecure Adaptive Phishing Intelligence Architecture** consists of seven layers:

1. **Layer 1: Input Acquisition Layer** - Collects incoming email artifacts.
2. **Layer 2: Preprocessing & Parsing Layer** - Processes raw email data.
3. **Layer 3: Multi-Engine Detection Layer**
   - **Semantic Engine:** Deceptive language, urgency, intent.
   - **Structural Heuristic Engine:** Spoofing, anomalies, symbol tricks.
   - **URL Risk Engine:** Typo-squatting, un-trusted TLDs, shortened chains.
   - **Contextual Trust Engine:** Allowlists, trusted contacts, context.
4. **Layer 4: Fusion Scoring Engine** - Final probability, confidence, severity, category.
5. **Layer 5: Explainability Layer** - Why flagged, signals, recommendations.
6. **Layer 6: Integration Layer** - API, extension, microservice deploy.
7. **Layer 7: Feedback & Retraining Layer** - Mark safe/phishing, analyst review, drift monitoring.

## Deployment Products
1. **PhishLens X Core API**: Backend engine for detection.
2. **PhishLens X Extension**: Browser/email extension for live inbox scanning.
3. **PhishLens X Command Dashboard**: Admin/analytics panel for monitoring threats and model performance.

## Tech Stack
- **AI/ML**: Python, PyTorch, Hugging Face (Transformers), Scikit-learn, XGBoost/LightGBM, SHAP/LIME, MLflow, Evidently AI.
- **Backend**: FastAPI, Uvicorn, Pydantic, Redis, PostgreSQL.
- **Extension**: JavaScript/TypeScript, Chrome Extension APIs (Manifest V3).
- **Frontend Dashboard**: React, Tailwind CSS, Chart.js / Recharts.
- **Infrastructure**: Docker, Nginx.

## Project Structure
```text
PhishLens-X/
├── backend-api/        # FastAPI Application
├── dashboard/          # React Admin Dashboard
├── extension/          # Chrome Extension
├── model-training/     # Jupyter Notebooks and Data Pipelines
└── docs/               # Architecture and API Specs
```

## Running the Application
Detailed instructions for running the API, Extension, and Dashboard will be updated as the implementation progresses.
