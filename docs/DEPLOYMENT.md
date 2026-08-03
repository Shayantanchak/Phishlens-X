# PhishLens-X Zero-Cost Cloud Deployment Guide

This guide provides step-by-step instructions to deploy **PhishLens-X** completely free of charge using Hugging Face Spaces for the backend AI engine and Vercel for the React Command Dashboard.

---

## Architecture Overview
```
+--------------------------+          +------------------------------------+
|  React Command Dashboard |          |  Hugging Face Spaces (Free Docker) |
|      (Deployed on)       | -------- |        FastAPI TAPIA Engine        |
|          Vercel          |  HTTPS   | (PyTorch + BERT + XGBoost Model)   |
+--------------------------+          +------------------------------------+
```

---

## 1. Deploying Backend API to Hugging Face Spaces (Free 16GB Docker)

### Why Hugging Face Spaces?
Hugging Face Spaces provides **16 GB RAM** and 2 CPU cores on its **Free Tier** in Docker mode, which is necessary for running PyTorch models (`mrm8488/bert-tiny-finetuned-sms-spam-detection`) without memory exhaustion.

### Steps:
1. Log in to [Hugging Face](https://huggingface.co/) and click **New Space**.
2. Set Space Name: `phishlens-x-api`
3. Select License: `MIT`
4. Select SDK: **Docker** (Blank template).
5. Clone your Hugging Face Space repository:
   ```bash
   git clone https://huggingface.co/spaces/<YOUR-USERNAME>/phishlens-x-api
   ```
6. Copy the contents of `backend-api/` into the cloned repository:
   - `app/`
   - `Dockerfile`
   - `requirements.txt`
7. Push to Hugging Face:
   ```bash
   git add .
   git commit -m "Deploy PhishLens-X Core API"
   git push origin main
   ```
8. Once built, your API will be live at:
   `https://<YOUR-USERNAME>-phishlens-x-api.hf.space`

---

## 2. Deploying React Command Dashboard to Vercel (Free)

### Steps:
1. Push your `PhishLens-X` repository to GitHub.
2. Sign in to [Vercel](https://vercel.com/) and click **Add New Project**.
3. Import your GitHub repository.
4. Set **Root Directory** to `dashboard`.
5. Set Build Settings:
   - Framework Preset: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`
6. Add Environment Variable (Optional):
   - `VITE_API_URL`: `https://<YOUR-USERNAME>-phishlens-x-api.hf.space`
7. Click **Deploy**.
8. Your dashboard will be live at `https://phishlens-x.vercel.app`.

---

## 3. Chrome Extension Configuration

Update `extension/manifest.json` host permissions to point to your live Hugging Face backend URL:
```json
"host_permissions": [
  "https://<YOUR-USERNAME>-phishlens-x-api.hf.space/api/v1/*"
]
```

To load in Google Chrome:
1. Open `chrome://extensions/`
2. Enable **Developer mode** (top right toggle).
3. Click **Load unpacked** and select the `extension/` folder.
