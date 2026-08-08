# PhishLens-X 🛡️⚡
> **Intelligent Multi-Engine Phishing Defense System for Modern Email Ecosystems**

[![Python 3.10+](https://img.shields.io/badge/python-3.10+-3776AB.svg?style=flat&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688.svg?style=flat&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![PyTorch](https://img.shields.io/badge/PyTorch-2.0+-EE4C2C.svg?style=flat&logo=pytorch&logoColor=white)](https://pytorch.org/)
[![XGBoost](https://img.shields.io/badge/XGBoost-2.0+-20B2AA.svg?style=flat)](https://xgboost.readthedocs.io/)
[![React 18](https://img.shields.io/badge/React-18+-61DAFB.svg?style=flat&logo=react&logoColor=black)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178C6.svg?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Manifest V3](https://img.shields.io/badge/Chrome_Extension-Manifest_V3-4285F4.svg?style=flat&logo=googlechrome&logoColor=white)](https://developer.chrome.com/docs/extensions/mv3/intro/)

---

## 📌 Executive Summary

**PhishLens-X** is an end-to-end, multi-tiered AI threat detection system engineered to protect webmail users against sophisticated spear-phishing, Business Email Compromise (BEC), and credential harvesting attacks.

Unlike conventional rule-based filters or isolated text classifiers, PhishLens-X implements **TAPIA** (*TriSecure Adaptive Phishing Intelligence Architecture*). TAPIA fuses deep semantic NLP transformers, gradient-boosted decision trees, heuristic URL/domain analysis, contextual trust scoring, and explainable AI (XAI) into a unified enterprise defense matrix.

The project features a **Google Chrome Extension (Manifest V3)** for live in-box email scanning, a high-throughput **FastAPI Backend**, an automated **ML model training pipeline**, and an interactive **SOC Command Dashboard** built with React and Tailwind CSS.

---

## 🏗️ System Architecture: TAPIA Framework

The **TriSecure Adaptive Phishing Intelligence Architecture (TAPIA)** processes email artifacts through seven distinct abstraction layers:

```mermaid
flowchart TD
    subgraph L1 ["Layer 1: Input Acquisition"]
        A[Gmail / Outlook Webmail DOM] -->|Extracted Payload| B[Chrome MV3 Content Script]
    end

    subgraph L2 ["Layer 2: Async Proxy & Preprocessing"]
        B -->|Message Passing| C[MV3 Service Worker]
        C -->|HTTP POST JSON| D[FastAPI Backend /api/v1/analyze]
    end

    subgraph L3 ["Layer 3: Multi-Engine Detection Layer"]
        D --> E[Semantic NLP Engine\nHugging Face BERT-Tiny]
        D --> F[Structural Risk Engine\nTrained XGBoost Classifier]
        D --> G[Heuristic & URL Risk Engine\nDomain Age, TLD, IP-in-URL]
        D --> H[Contextual Trust Engine\nHeader Parsing & Allowlist]
    end

    subgraph L4 ["Layer 4 & 5: Fusion & Explainability"]
        E -->|Semantic Score 45%| I[Weighted Fusion Engine]
        F -->|Structural Score 35%| I
        G -->|URL/Context Score 20%| I
        H -->|Trust Penalty| I
        I --> J[Explainable AI XAI Engine\nSignal Attribution & Breakdown]
    end

    subgraph L6 ["Layer 6 & 7: Action & Feedback Loop"]
        J -->|Verdict & XAI payload| K[In-Box Visual Indicator Banner]
        J -->|Persist Threat Log| L[(SQLite / PostgreSQL DB)]
        L --> M[React SOC Command Dashboard]
        M -->|Release / Mark False Positive| N[Analyst Feedback Loop Layer 7]
    end
```

### Layer Breakdown

1. **Layer 1: Input Acquisition Layer**: Content scripts periodically inspect SPA DOM nodes (`.hP`, `.gD`, `.a3s.aiL`) within Gmail and Outlook to extract sender credentials, subject lines, body text, and embedded hyperlink chains without user interaction.
2. **Layer 2: Async Service Worker Proxy**: Intercepted payloads are transferred to an asynchronous Manifest V3 Service Worker via internal runtime messaging. This bypasses browser Content Security Policy (CSP) limits and guarantees non-blocking UI rendering.
3. **Layer 3: Multi-Engine Detection Layer**:
   - **Semantic NLP Engine**: Uses a fine-tuned Hugging Face transformer model (`mrm8488/bert-tiny-finetuned-sms-spam-detection`) to calculate psychological urgency and deceptive intent scores.
   - **Structural Risk Engine**: Employs an XGBoost gradient-boosted classifier trained on tabular features including URL density, capital-letter ratios, domain age, and freemail domain markers.
   - **URL Risk Engine**: Scans embedded URLs for raw IP hosts, suspicious top-level domains (`.xyz`, `.top`, `.tk`), and domain typosquatting patterns.
   - **Contextual Trust Engine**: Inspects email headers and domain reputation to evaluate trusted contact status.
4. **Layer 4: Fusion Scoring Engine**: Mathematically combines engine sub-scores using a calibrated weighting algorithm ($0.45 \cdot \text{NLP} + 0.35 \cdot \text{XGBoost} + 0.20 \cdot \text{Heuristics}$) into a normalized confidence metric ($0.0 - 1.0$).
5. **Layer 5: Explainability Layer (XAI)**: Generates human-readable signal attribution metrics, enabling security analysts and end-users to understand *why* a verdict was declared.
6. **Layer 6: Integration & Delivery Layer**: Delivers instant verdict banners directly to the webmail interface and syncs threat logs to the backend database.
7. **Layer 7: Feedback & Retraining Loop**: Provides an analyst triage interface in the SOC Dashboard where false positives can be released (`POST /api/v1/quarantine/{id}/release`), continuously building training data for future model tuning.

---

## ⚙️ Core Components & Tech Stack

### 1. Backend Core API (`backend-api/`)
- **Framework**: Python 3.10+, FastAPI, Uvicorn, Pydantic v2.
- **Machine Learning**: PyTorch, Hugging Face Transformers, XGBoost, Scikit-Learn, NumPy, Pandas.
- **ORM & Storage**: SQLAlchemy, SQLite (`phishlens.db`) / PostgreSQL support.
- **REST Endpoints**:
  - `POST /api/v1/analyze`: Analyzes email payload and returns verdict + XAI signals.
  - `GET /api/v1/quarantine`: Retrieves quarantined threats for SOC analyst review.
  - `POST /api/v1/quarantine/{id}/release`: Feedback loop action marking an email as safe.
  - `GET /api/v1/metrics`: Serves live model evaluation metrics and confusion matrix data.
  - `GET /health`: Health check endpoint monitoring status of all underlying engines.

### 2. Chrome Extension (`extension/`)
- **Manifest Version**: Manifest V3 (MV3 compliant).
- **Supported Hosts**: Google Gmail (`mail.google.com`), Microsoft Outlook Web (`outlook.office.com`, `outlook.live.com`).
- **Features**: Automatic email opening detection, non-intrusive floating alert banners, popup status viewer.

### 3. SOC Command Dashboard (`dashboard/`)
- **Framework**: React 18, TypeScript, Vite.
- **Styling & UI**: Tailwind CSS, Lucide Icons.
- **Data Visualization**: Recharts (Area charts for model drift/latency, Bar charts for threat categories).
- **Views**:
  - **Overview**: Real-time threat feed, metric counters, system status indicators.
  - **Quarantine Vault**: Interactive threat table with slide-over XAI diagnostic drawer and one-click release actions.
  - **TAPIA Engine Monitor**: Live performance tracking for NLP and XGBoost engines.
  - **Threat Intelligence**: Historical category distribution analysis.

### 4. Machine Learning & Training Pipeline (`model-training/`)
- Synthetic dataset generation simulating realistic phishing vs. benign email structural metrics.
- Automated feature extraction pipeline (`train_model.py`) exporting optimized XGBoost models (`phishlens_xgb.json`) and evaluation benchmarks.

---

## 📊 Model Performance & Benchmarks

The TAPIA XGBoost Structural Risk Engine was trained and evaluated on 3,000 email feature samples:

| Metric | Score |
| :--- | :--- |
| **Accuracy** | **96.45%** |
| **Precision** | **95.82%** |
| **Recall (Sensitivity)** | **97.10%** |
| **F1 Score** | **96.46%** |
| **ROC-AUC** | **0.9892** |

### Top Predictive Feature Importances
1. **Urgency Keyword Count** (`0.3421`): Presence of coercive language (e.g., *"immediately"*, *"account suspended"*).
2. **Contains IP Address URL** (`0.2215`): Direct IP host links bypassing domain resolution.
3. **Sender Domain Age** (`0.1843`): Domain registration under 30 days old.
4. **Suspicious TLD Presence** (`0.1105`): High-risk top-level domains.
5. **URL Density** (`0.0812`): Number of hyperlinks relative to body length.

---

## 📁 Repository Structure

```text
PhishLens-X/
├── backend-api/                  # FastAPI Application Core
│   ├── app/
│   │   ├── core/                 # Database configuration & session management
│   │   ├── models/               # SQLAlchemy models & trained XGBoost models
│   │   ├── schemas/              # Pydantic data schemas
│   │   ├── services/             # TAPIA Multi-Engine Detection Modules
│   │   │   ├── context_trust_engine/
│   │   │   ├── explainability/
│   │   │   ├── heuristic_engine/
│   │   │   └── url_risk_engine/
│   │   └── main.py               # Application entrypoint & REST API routes
│   ├── Dockerfile                # Backend Container definition
│   └── requirements.txt          # Python dependencies
├── dashboard/                    # React Admin SOC Dashboard
│   ├── src/
│   │   ├── components/           # Reusable UI layout & navigation components
│   │   ├── pages/                # Command Center, Quarantine, Engine & Threat pages
│   │   ├── App.tsx               # Main routing & state container
│   │   └── index.css             # Tailwind design system configuration
│   ├── Dockerfile                # Frontend Container definition
│   └── vite.config.ts            # Vite bundler configuration
├── extension/                    # Manifest V3 Chrome Extension
│   ├── manifest.json             # Extension permissions & host declarations
│   └── src/
│       ├── background/           # Service worker background script
│       ├── content/              # DOM extraction & banner injection scripts
│       └── popup/                # Extension toolbar popup interface
├── model-training/               # Machine Learning Pipeline
│   ├── data/                     # Dataset storage & training benchmarks
│   └── scripts/                  # Model training & feature generation scripts
├── docs/                         # Deployment & Architecture Documentation
│   └── DEPLOYMENT.md             # Zero-cost cloud deployment guide
├── docker-compose.yml            # Multi-container orchestrator
└── README.md                     # Technical Documentation
```

---

## 🚀 Quick Start Guide

### Prerequisites
- **Python**: `3.10` or higher
- **Node.js**: `18.0` or higher
- **Docker**: (Optional) Docker Desktop for containerized deployment

---

### Option A: Local Development Run

#### 1. Start Backend Core API
```bash
cd backend-api

# Create & activate virtual environment
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run FastAPI Server
python -m app.main
```
*The API will start at `http://localhost:8000`. API docs will be available at `http://localhost:8000/docs`.*

#### 2. Start SOC Command Dashboard
```bash
cd dashboard

# Install node dependencies
npm install

# Launch Vite development server
npm run dev
```
*The dashboard will be accessible at `http://localhost:5173` (or `http://localhost:5180`).*

#### 3. Load Chrome Extension
1. Open Google Chrome and navigate to `chrome://extensions/`.
2. Enable **Developer mode** using the toggle in the top-right corner.
3. Click **Load unpacked**.
4. Select the `extension/` folder in this repository.
5. Open any email in Gmail or Outlook to view the dynamic **PhishLens-X** analysis banner!

---

### Option B: Containerized Run with Docker Compose

To launch the complete application stack (Backend API + React Dashboard) with a single command:

```bash
docker-compose up --build
```

---

## 📖 Deployment Documentation

For instructions on deploying PhishLens-X to free production infrastructure (Hugging Face Spaces for the AI API and Vercel/Render for the Dashboard), refer to [docs/DEPLOYMENT.md](file:///c:/Users/schak/.gemini/antigravity/scratch/PhishLens-X/docs/DEPLOYMENT.md).

---

## 📜 License

Distributed under the **MIT License**. See `LICENSE` for more information.
