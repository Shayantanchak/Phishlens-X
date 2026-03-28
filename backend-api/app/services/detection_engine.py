from transformers import pipeline
import xgboost as xgb
import numpy as np

class TAPIAEngine:
    def __init__(self):
        print("[TAPIA] Initializing Multi-Engine Detection System...")
        
        # 1. Load HuggingFace NLP Model (Semantic Engine)
        # Using a tiny BERT model fine-tuned for spam/phishing texts to optimize local memory and speed.
        print("[TAPIA] Loading HuggingFace Transformer Model...")
        try:
            self.nlp_model = pipeline(
                "text-classification", 
                model="mrm8488/bert-tiny-finetuned-sms-spam-detection"
            )
        except Exception as e:
            print(f"[TAPIA] Error loading HuggingFace model: {e}")
            self.nlp_model = None

        # 2. Load XGBoost Model (Structural Heuristic Engine)
        print("[TAPIA] Initializing XGBoost Structural Engine...")
        self.xgb_model = self._initialize_xgboost()
        print("[TAPIA] Engines online and ready.")

    def _initialize_xgboost(self):
        """
        In production, this loads a saved .json or .bin model file.
        For this Phase 3 local sprint, we train a lightweight model instantly 
        on dummy structural data to provide the real XGBoost execution flow.
        Features mapping: [url_count, sender_is_freemail, text_length]
        """
        # Training data: [Normal, Phishing, Normal, Phishing]
        X_train = np.array([
            [0, 0, 200],  
            [4, 1, 45],   
            [1, 0, 500],  
            [6, 1, 15]    
        ])
        y_train = np.array([0, 1, 0, 1])
        
        dtrain = xgb.DMatrix(X_train, label=y_train)
        params = {
            "objective": "binary:logistic", 
            "eval_metric": "logloss", 
            "max_depth": 3,
            "learning_rate": 0.1
        }
        
        model = xgb.train(params, dtrain, num_boost_round=10)
        return model

    def analyze(self, subject: str, body: str, sender_email: str, urls: list) -> dict:
        text_to_analyze = f"{subject} {body}"[:512] # Truncate to BERT max seq length
        
        # --- Engine 1: Semantic NLP (HuggingFace) ---
        semantic_confidence = 0.0
        if self.nlp_model and text_to_analyze.strip():
            # nlp_model returns e.g. [{'label': 'LABEL_1', 'score': 0.99}]
            result = self.nlp_model(text_to_analyze)[0]
            label_name = result['label'].lower()
            score = result['score']
            
            # 'label_1' is typically spam/malicious in this specific model
            if 'spam' in label_name or 'label_1' in label_name:
                semantic_confidence = score
            else:
                semantic_confidence = 1.0 - score
        else:
            # Fallback if text is empty
            semantic_confidence = 0.1
            
        # --- Engine 2: Structural Risk (XGBoost) ---
        url_count = len(urls)
        
        # Check standard freemail providers
        freemail_domains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'aol.com']
        sender_domain = sender_email.split('@')[-1].lower() if '@' in sender_email else ''
        is_freemail = 1 if sender_domain in freemail_domains else 0
        
        text_len = len(text_to_analyze)
        
        # Predict using XGBoost
        features = np.array([[url_count, is_freemail, text_len]])
        dtest = xgb.DMatrix(features)
        structural_risk = float(self.xgb_model.predict(dtest)[0])
        
        # --- Engine 3: Fusion Scoring Engine ---
        # Weights: 60% Semantic meaning, 40% Structural anomalies
        fusion_score = (semantic_confidence * 0.60) + (structural_risk * 0.40)
        
        verdict = "phishing" if fusion_score > 0.65 else "safe"
        
        # Contextualize Category
        if verdict == "phishing":
            if url_count > 0:
                threat_category = "Malicious URL / Credential Theft"
            else:
                threat_category = "Social Engineering / BEC"
        else:
            threat_category = "Clear"

        return {
            "verdict": verdict,
            "confidence_score": fusion_score,
            "threat_category": threat_category,
            "explainability": {
                "semantic_confidence": round(semantic_confidence * 100, 1),
                "structural_heuristics": round(structural_risk * 100, 1),
                "url_risk_index": 95.0 if url_count > 2 else 15.0,
                "contextual_trust": 95.0 if not is_freemail else 40.0
            }
        }

# Initialize a global singleton instance of the engine logic
tapia_engine = TAPIAEngine()
