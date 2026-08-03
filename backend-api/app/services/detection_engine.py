import os
import json
import numpy as np
import xgboost as xgb
from transformers import pipeline

from app.services.url_risk_engine.url_risk_engine import url_risk_engine
from app.services.heuristic_engine.heuristic_engine import heuristic_engine
from app.services.context_trust_engine.context_trust_engine import context_trust_engine
from app.services.explainability.explainability_engine import explainability_engine

class TAPIAEngine:
    def __init__(self):
        print("[TAPIA] Initializing TriSecure Adaptive Phishing Intelligence Architecture...")
        
        # 1. HuggingFace Transformer Model (Semantic NLP Engine)
        print("[TAPIA] Loading HuggingFace Transformer NLP Model...")
        try:
            self.nlp_model = pipeline(
                "text-classification", 
                model="mrm8488/bert-tiny-finetuned-sms-spam-detection"
            )
        except Exception as e:
            print(f"[TAPIA] Error loading HuggingFace model: {e}")
            self.nlp_model = None

        # 2. Load Trained XGBoost Model (Structural Risk Engine)
        print("[TAPIA] Initializing XGBoost Structural Engine...")
        self.xgb_model = self._load_or_train_xgboost()
        print("[TAPIA] TAPIA All Detection Engines online and operational.")

    def _load_or_train_xgboost(self):
        model_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "models", "phishlens_xgb.json")
        if os.path.exists(model_path):
            try:
                model = xgb.XGBClassifier()
                model.load_model(model_path)
                print(f"[TAPIA] Successfully loaded trained XGBoost model from {model_path}")
                return model
            except Exception as e:
                print(f"[TAPIA] Could not load saved model ({e}), falling back to dummy trainer.")
        
        # Fallback dummy training if file not yet generated
        X_train = np.array([[0, 0, 200], [4, 1, 45], [1, 0, 500], [6, 1, 15]])
        y_train = np.array([0, 1, 0, 1])
        model = xgb.XGBClassifier(n_estimators=10, max_depth=3)
        model.fit(X_train, y_train)
        return model

    def analyze(self, subject: str, body: str, sender_email: str, urls: list, headers: dict = None) -> dict:
        text_to_analyze = f"{subject} {body}"[:512]
        
        # 1. Semantic NLP Engine
        semantic_confidence = 0.1
        if self.nlp_model and text_to_analyze.strip():
            try:
                res = self.nlp_model(text_to_analyze)[0]
                score = res['score']
                label = res['label'].lower()
                semantic_confidence = score if ('spam' in label or 'label_1' in label) else (1.0 - score)
            except Exception:
                semantic_confidence = 0.5

        # 2. Structural Heuristics & URL Engine
        heuristic_res = heuristic_engine.evaluate_heuristics(subject, body, sender_email)
        url_res = url_risk_engine.evaluate_urls(urls)
        trust_res = context_trust_engine.evaluate_trust(sender_email, headers)

        # 3. XGBoost Structural Inference
        # Features matching train_model.py:
        # ['url_count', 'contains_ip_url', 'url_length_avg', 'is_freemail_sender',
        #  'sender_domain_age_days', 'urgency_keyword_count', 'uppercase_ratio', 'body_length', 'has_suspicious_tld']
        avg_url_len = (sum(len(u) for u in urls) / len(urls)) if urls else 0.0
        
        features_df = [
            len(urls),
            1 if url_res['has_ip_url'] else 0,
            avg_url_len,
            1 if heuristic_res['is_freemail'] else 0,
            30 if heuristic_res['is_freemail'] else 365, # Domain age proxy
            heuristic_res['urgency_keyword_count'],
            heuristic_res['uppercase_ratio'],
            len(text_to_analyze),
            1 if url_res['has_suspicious_tld'] else 0
        ]

        try:
            # Predict probability if full XGB model loaded
            if hasattr(self.xgb_model, 'predict_proba'):
                xgb_prob = float(self.xgb_model.predict_proba([features_df])[0][1])
            else:
                xgb_prob = float(self.xgb_model.predict(np.array([features_df[:3]]))[0])
        except Exception:
            # Mathematical fallback heuristic calculation
            xgb_prob = (heuristic_res['heuristic_score'] + url_res['max_risk_score']) / 200.0

        # 4. Fusion Engine
        # Weights: 45% Semantic NLP, 35% XGBoost Structural, 20% URL/Contextual Risk
        url_context_norm = (url_res['max_risk_score'] + (100.0 - trust_res['trust_score'])) / 200.0
        fusion_score = (semantic_confidence * 0.45) + (xgb_prob * 0.35) + (url_context_norm * 0.20)
        fusion_score = float(max(0.0, min(1.0, fusion_score)))
        
        verdict = "phishing" if fusion_score > 0.65 else "safe"
        
        # Categorize threat
        if verdict == "phishing":
            if url_res['has_ip_url'] or url_res['has_suspicious_tld']:
                threat_category = "Malicious URL / Credential Theft"
            elif heuristic_res['urgency_keyword_count'] > 0:
                threat_category = "Social Engineering / BEC"
            else:
                threat_category = "Brand Impersonation"
        else:
            threat_category = "Clear"

        # 5. Explainability Layer
        xai_data = explainability_engine.generate_explanation(
            semantic_confidence, heuristic_res, url_res, trust_res, fusion_score
        )

        return {
            "verdict": verdict,
            "confidence_score": fusion_score,
            "threat_category": threat_category,
            "explainability": xai_data["sub_scores"],
            "explainability_full": xai_data
        }

tapia_engine = TAPIAEngine()
