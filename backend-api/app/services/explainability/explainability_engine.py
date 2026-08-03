class ExplainabilityEngine:
    """
    Generates Layer 5 human-readable Explainable AI (XAI) threat vectors & reasons.
    """
    def __init__(self):
        pass

    def generate_explanation(self, 
                             semantic_score: float, 
                             heuristic_data: dict, 
                             url_data: dict, 
                             trust_data: dict, 
                             fusion_score: float) -> dict:
        reasons = []
        
        if semantic_score > 0.60:
            reasons.append("NLP Semantic Engine detected social engineering & phishing intent patterns.")
        
        if heuristic_data.get("urgency_keyword_count", 0) > 0:
            reasons.append(f"Urgency manipulation detected ({heuristic_data['urgency_keyword_count']} high-risk keywords).")
            
        if heuristic_data.get("is_freemail"):
            reasons.append("Sender uses public freemail domain instead of official organizational domain.")
            
        if url_data.get("has_ip_url"):
            reasons.append("Raw IP address host link identified inside email body.")
            
        if url_data.get("has_suspicious_tld"):
            reasons.append("Embedded URL relies on suspicious/un-trusted Top-Level Domain (TLD).")
            
        if url_data.get("has_shortener"):
            reasons.append("URL shorteners detected concealing true destination target.")
            
        if not trust_data.get("is_trusted_domain"):
            reasons.append("Sender domain lacks established historical organizational trust.")
            
        if not reasons and fusion_score <= 0.65:
            reasons.append("No abnormal phishing signals detected. Email verified as clean.")
            
        return {
            "primary_verdict": "phishing" if fusion_score > 0.65 else "safe",
            "confidence_pct": round(fusion_score * 100, 1),
            "threat_signals": reasons,
            "sub_scores": {
                "semantic_confidence": round(semantic_score * 100, 1),
                "structural_heuristics": heuristic_data.get("heuristic_score", 0.0),
                "url_risk_index": url_data.get("max_risk_score", 0.0),
                "contextual_trust": trust_data.get("trust_score", 0.0)
            }
        }

explainability_engine = ExplainabilityEngine()
