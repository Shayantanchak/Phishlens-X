from fpdf import FPDF
import datetime

class PDF(FPDF):
    def header(self):
        self.set_font('helvetica', 'B', 15)
        self.set_text_color(0, 102, 204)
        self.cell(0, 10, 'PhishLens-X Development Log & Architecture', border=False, ln=True, align='C')
        self.ln(5)

    def footer(self):
        self.set_y(-15)
        self.set_font('helvetica', 'I', 8)
        self.set_text_color(128, 128, 128)
        self.cell(0, 10, f'Page {self.page_no()}', 0, 0, 'C')

    def chapter_title(self, num, title):
        self.set_font('helvetica', 'B', 12)
        self.set_text_color(0, 0, 0)
        self.set_fill_color(240, 240, 240)
        self.cell(0, 10, f'Chapter {num} : {title}', 0, 1, 'L', fill=True)
        self.ln(4)

    def chapter_body(self, body):
        self.set_font('helvetica', '', 11)
        self.set_text_color(40, 40, 40)
        self.multi_cell(0, 7, body)
        self.ln(5)

pdf = PDF()
pdf.add_page()
pdf.set_auto_page_break(auto=True, margin=15)

content_sections = [
    {
        "title": "Project Initialization & The TAPIA Architecture",
        "body": "The project was initialized as 'PhishLens-X', a state-of-the-art intelligent phishing defense system built for modern email ecosystems mapping to the TriSecure Adaptive Phishing Intelligence Architecture (TAPIA).\n\n"
                "The core directory structure was scaffolded:\n"
                "  - backend-api/ (FastAPI)\n"
                "  - dashboard/ (Vite/React)\n"
                "  - extension/ (Chrome MV3)\n"
    },
    {
        "title": "Building the Frontline: Chrome Extension (Layer 1 Input)",
        "body": "A custom Manifest V3 Google Chrome extension was written from scratch. It directly injects content scripts (content.js and content.css) into webmail clients like Gmail and Outlook (Office 365/Live).\n\n"
                "The extension dynamically scrapes the `.hP`, `.gD`, and `.a3s.aiL` DOM nodes inside SPAs to extract:\n"
                "- Sender Email and display names\n"
                "- Subject lines and body text\n"
                "- Embedded URLs\n\n"
                "It sends this intercepted payload via HTTP POST to the local FastAPI backend. Upon receiving a response, it dynamically injects a color-coded 'PhishLens X: verdict' floating banner at the top of the email!"
    },
    {
        "title": "The AI Brain: HuggingFace & XGBoost Integration (Layer 3)",
        "body": "The backend was migrated from 'mock logic' to a true Multi-Engine workflow by creating detection_engine.py.\n\n"
                "1. Semantic NLP Engine: Uses the HuggingFace `transformers` library to download and run inference on 'mrm8488/bert-tiny-finetuned-sms-spam-detection'. It tokenizes the email body and calculates a semantic suspicion score.\n"
                "2. Structural Heuristic Engine: Initializes a fast XGBoost tree classifier mapping features like URL count, freemail sender domains, and text length anomalies to evaluate structural risk.\n"
                "3. Fusion Engine: Mathematically combines both scores (e.g., 60% Semantic, 40% Structural) into a final Confidence Interval."
    },
    {
        "title": "Database Setup & SQLite Refactoring",
        "body": "To decouple the project from a heavy local PostgreSQL installation requirements during the MVP sprint, the SQLAlchemy backend was refactored to use a local `phishlens.db` SQLite file. This dynamically stores every intercepted `EmailThreat` entry including full Threat Categories and Explainability JSON matrices."
    },
    {
        "title": "SOC Command Dashboard (React + Tailwind + Recharts)",
        "body": "The React UI was radically expanded using Tailwind CSS and Recharts to act as a 360-degree Command Center:\n\n"
                "- Quarantine Vault: Dynamically fetches threats via GET /api/v1/quarantine and renders them. It includes a beautiful Slide-Over Context Panel detailing Layer 5 Explainable AI (XAI) signals.\n"
                "- Tapia Engine Monitor: Renders AreaCharts tracking NLP and XGBoost model drift and latency health checks.\n"
                "- Threat Intelligence: Analyzes dominant attack vectors via sophisticated BarCharts representing real-world categorization."
    },
    {
        "title": "Layer 7 Reinforcement & Dockerization",
        "body": "A Feedback Loop (Layer 7) was added via the Dashboard's 'Release safely' button, which triggers the backend `/api/v1/quarantine/{id}/release` endpoint. This functionally marks threats as false-positives for future drift-monitoring.\n\n"
                "Finally, the entire stack was containerized by creating `Dockerfile` configurations for both the FastAPI and React layers, united under an orchestrating `docker-compose.yml` file for single-command deployments."
    },
    {
        "title": "Deployment & Cloud Strategy Discussed",
        "body": "Options for moving off localhost were evaluated:\n"
                "1. Zero-Cost Hardware-Based: Ngrok tunneling for instant laptop-to-internet beta testing.\n"
                "2. The 'Free AI Cloud': Hugging Face Spaces (Docker runtime) providing 16GB RAM for heavy PyTorch models.\n"
                "3. Advanced Production Route: AWS EC2 (t3.medium) to host the full stack permanently."
    }
]

for i, section in enumerate(content_sections, 1):
    pdf.chapter_title(i, section['title'])
    pdf.chapter_body(section['body'])

file_path = "PhishLens-X_Development_Journey.pdf"
pdf.output(file_path)
print(f"Successfully generated {file_path}")
