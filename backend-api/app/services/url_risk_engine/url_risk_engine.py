import re
import math
from urllib.parse import urlparse

SUSPICIOUS_TLDS = {
    'zip', 'mov', 'top', 'xyz', 'work', 'gq', 'cf', 'tk', 'ml', 'ga', 
    'click', 'link', 'download', 'racing', 'party', 'review', 'stream', 'club'
}

KNOWN_SHORTENERS = {
    'bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'is.gd', 'buff.ly', 
    'ow.ly', 'rebrand.ly', 'tiny.cc', 'cutt.ly', 'rb.gy'
}

class URLRiskEngine:
    """
    Evaluates URL security metrics: entropy, suspicious TLDs, IP hosts, shortening, and path depth.
    """
    def __init__(self):
        pass

    def calculate_entropy(self, text: str) -> float:
        if not text:
            return 0.0
        prob = [float(text.count(c)) / len(text) for c in set(text)]
        return -sum([p * math.log2(p) for p in prob])

    def evaluate_url(self, url: str) -> dict:
        parsed = urlparse(url if url.startswith(('http://', 'https://')) else f'http://{url}')
        domain = parsed.netloc.lower().split(':')[0]
        
        # Check IP host
        is_ip = bool(re.match(r'^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$', domain))
        
        # TLD check
        tld = domain.split('.')[-1] if '.' in domain else ''
        is_suspicious_tld = tld in SUSPICIOUS_TLDS
        
        # Shortener check
        is_shortener = domain in KNOWN_SHORTENERS
        
        # Subdomain depth
        subdomain_count = max(0, len(domain.split('.')) - 2)
        
        entropy = self.calculate_entropy(domain)
        
        # Calculate risk score (0 to 100)
        risk_score = 15.0
        if is_ip:
            risk_score += 45.0
        if is_suspicious_tld:
            risk_score += 30.0
        if is_shortener:
            risk_score += 25.0
        if subdomain_count >= 3:
            risk_score += 20.0
        if entropy > 3.8:
            risk_score += 15.0
            
        return {
            "url": url,
            "domain": domain,
            "is_ip": is_ip,
            "is_suspicious_tld": is_suspicious_tld,
            "is_shortener": is_shortener,
            "entropy": round(entropy, 2),
            "risk_score": min(100.0, round(risk_score, 1))
        }

    def evaluate_urls(self, urls: list) -> dict:
        if not urls:
            return {
                "max_risk_score": 10.0,
                "url_count": 0,
                "has_ip_url": False,
                "has_suspicious_tld": False,
                "has_shortener": False,
                "details": []
            }
            
        details = [self.evaluate_url(u) for u in urls]
        max_risk = max([d["risk_score"] for d in details])
        
        return {
            "max_risk_score": max_risk,
            "url_count": len(urls),
            "has_ip_url": any(d["is_ip"] for d in details),
            "has_suspicious_tld": any(d["is_suspicious_tld"] for d in details),
            "has_shortener": any(d["is_shortener"] for d in details),
            "details": details
        }

url_risk_engine = URLRiskEngine()
