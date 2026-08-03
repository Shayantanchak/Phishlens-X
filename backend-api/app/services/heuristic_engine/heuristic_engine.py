import re

FREEMAIL_DOMAINS = {'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'aol.com', 'icloud.com', 'mail.com'}
URGENCY_KEYWORDS = [
    'urgent', 'action required', 'account suspended', 'immediate', 'verify your account',
    'unauthorized login', 'security alert', 'password reset', 'wire transfer', 'invoice overdue',
    'bank details', 'update payment', 'suspended', 'limited access'
]

class HeuristicEngine:
    """
    Evaluates structural email attributes and social engineering indicators.
    """
    def __init__(self):
        pass

    def evaluate_heuristics(self, subject: str, body: str, sender_email: str) -> dict:
        text = f"{subject} {body}".strip()
        
        # Sender freemail analysis
        sender_domain = sender_email.split('@')[-1].lower() if '@' in sender_email else ''
        is_freemail = sender_domain in FREEMAIL_DOMAINS
        
        # Urgency keyword count
        urgency_count = sum(1 for kw in URGENCY_KEYWORDS if kw in text.lower())
        
        # Uppercase ratio
        total_alpha = sum(1 for c in text if c.isalpha())
        uppercase_count = sum(1 for c in text if c.isupper())
        uppercase_ratio = (uppercase_count / total_alpha) if total_alpha > 0 else 0.0
        
        # Structural anomaly score (0 to 100)
        heuristic_score = 10.0
        if is_freemail:
            heuristic_score += 25.0
        if urgency_count >= 1:
            heuristic_score += min(45.0, urgency_count * 15.0)
        if uppercase_ratio > 0.25:
            heuristic_score += 20.0
        if len(text) < 100 and urgency_count >= 1:
            heuristic_score += 15.0 # Short urgent phishing email profile
            
        return {
            "sender_domain": sender_domain,
            "is_freemail": is_freemail,
            "urgency_keyword_count": urgency_count,
            "uppercase_ratio": round(uppercase_ratio, 4),
            "heuristic_score": min(100.0, round(heuristic_score, 1))
        }

heuristic_engine = HeuristicEngine()
