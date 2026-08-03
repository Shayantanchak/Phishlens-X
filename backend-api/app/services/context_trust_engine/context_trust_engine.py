TRUSTED_DOMAINS = {
    'google.com', 'microsoft.com', 'apple.com', 'amazon.com', 'github.com',
    'linkedin.com', 'stripe.com', 'slack.com', 'zoom.us'
}

class ContextTrustEngine:
    """
    Evaluates contextual reputation, organization domain trust, and sender allowlists.
    """
    def __init__(self):
        pass

    def evaluate_trust(self, sender_email: str, headers: dict = None) -> dict:
        sender_domain = sender_email.split('@')[-1].lower() if '@' in sender_email else ''
        
        is_trusted_domain = sender_domain in TRUSTED_DOMAINS
        
        # Base contextual trust score (0 to 100)
        trust_score = 90.0 if is_trusted_domain else 40.0
        
        # Check basic SPF/DKIM headers if present
        if headers:
            spf = str(headers.get('Received-SPF', '')).lower()
            dkim = str(headers.get('DKIM-Signature', '')).lower()
            if 'pass' in spf:
                trust_score += 10.0
            if dkim:
                trust_score += 10.0

        return {
            "sender_domain": sender_domain,
            "is_trusted_domain": is_trusted_domain,
            "trust_score": min(100.0, round(trust_score, 1))
        }

context_trust_engine = ContextTrustEngine()
