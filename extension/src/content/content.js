console.log("PhishLens X Content Script injected.");

const analyzedEmails = new Set();
const CLOUD_API_URL = "https://phishlens-x.onrender.com/api/v1/analyze";
const LOCAL_API_URL = "http://localhost:8000/api/v1/analyze";

function extractGmailData() {
    const subjectEl = document.querySelector('h2.hP');
    if (!subjectEl) return null;

    const emailId = window.location.hash + "|" + subjectEl.innerText;
    if (analyzedEmails.has(emailId)) return null;

    const senderEl = document.querySelector('.gD');
    const senderEmail = senderEl ? senderEl.getAttribute('email') : '';
    const senderName = senderEl ? (senderEl.getAttribute('name') || senderEl.innerText) : '';

    const bodyEls = document.querySelectorAll('.a3s.aiL');
    let body = "";
    if (bodyEls.length > 0) {
        body = bodyEls[bodyEls.length - 1].innerText;
    }

    const urls = [];
    if (bodyEls.length > 0) {
        const linkEls = bodyEls[bodyEls.length - 1].querySelectorAll('a');
        linkEls.forEach(a => {
            if (a.href) urls.push(a.href);
        });
    }

    if (!subjectEl.innerText && !body) return null;

    analyzedEmails.add(emailId);

    return {
        emailId,
        subject: subjectEl.innerText || "No Subject",
        body: body || "",
        sender_email: senderEmail || "unknown@unknown.com",
        sender_name: senderName || "Unknown",
        urls: urls,
        headers: {}
    };
}

function extractOutlookData() {
    const subjectEl = document.querySelector('[aria-label="Subject"]');
    if (!subjectEl) return null;

    const emailId = window.location.hash + "|" + subjectEl.innerText;
    if (analyzedEmails.has(emailId)) return null;

    const senderEl = document.querySelector('.OZZyN span, .OZZyN div');
    const senderEmail = senderEl ? senderEl.innerText : 'unknown@unknown.com';
    const senderName = 'Unknown';

    const bodyEl = document.querySelector('[aria-label="Message body"]');
    const body = bodyEl ? bodyEl.innerText : "";

    const urls = [];
    if (bodyEl) {
         const linkEls = bodyEl.querySelectorAll('a');
         linkEls.forEach(a => {
             if (a.href) urls.push(a.href);
         });
    }

    if (!subjectEl.innerText && !body) return null;

    analyzedEmails.add(emailId);

    return {
        emailId,
        subject: subjectEl.innerText || "No Subject",
        body: body,
        sender_email: senderEmail.includes('@') ? senderEmail : "unknown@unknown.com",
        sender_name: senderName,
        urls: urls,
        headers: {}
    };
}

function analyzeEmail(data, containerToInjectIndicator) {
    if (!data) return;

    console.log("Analyzing email with PhishLens X Cloud:", data.subject);

    showIndicator("PhishLens X: Analyzing email concepts...", "neutral", containerToInjectIndicator);

    const payload = {
        subject: data.subject,
        body: data.body,
        sender_email: data.sender_email,
        sender_name: data.sender_name,
        urls: data.urls,
        headers: data.headers
    };

    // Try live cloud backend first, fallback to local if offline
    fetch(CLOUD_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    })
    .catch(() => {
        return fetch(LOCAL_API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
    })
    .then(response => {
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
    })
    .then(result => {
        console.log("PhishLens Result:", result);
        if (result.verdict === "phishing") {
            showIndicator(`⚠️ WARNING: ${result.threat_category} Detected! Confidence: ${(result.confidence_score * 100).toFixed(1)}%`, "danger", containerToInjectIndicator);
        } else {
            showIndicator(`✅ Safe Email. Confidence: ${(result.confidence_score * 100).toFixed(1)}%`, "success", containerToInjectIndicator);
        }
    })
    .catch(error => {
        console.error("PhishLens Analysis Failed:", error);
        showIndicator("❌ PhishLens Analysis Failed.", "error", containerToInjectIndicator);
    });
}

function showIndicator(message, status, containerClassOrElement) {
    const existing = document.getElementById("phishlens-indicator");
    if (existing) {
        existing.remove();
    }

    const indicator = document.createElement("div");
    indicator.id = "phishlens-indicator";
    indicator.textContent = message;
    
    indicator.className = `phishlens-banner phishlens-${status}`;

    let parent = null;
    if (typeof containerClassOrElement === 'string') {
        parent = document.querySelector(containerClassOrElement);
    } else if (containerClassOrElement) {
        parent = containerClassOrElement;
    }

    if (parent) {
        parent.insertBefore(indicator, parent.firstChild);
    } else {
        indicator.style.position = 'fixed';
        indicator.style.top = '70px';
        indicator.style.right = '20px';
        indicator.style.zIndex = '999999';
        indicator.style.minWidth = '300px';
        document.body.appendChild(indicator);
    }
}

function checkForEmails() {
    const isGmail = window.location.hostname.includes('mail.google.com');
    const isOutlook = window.location.hostname.includes('outlook');

    let data = null;
    let container = null;

    if (isGmail) {
        data = extractGmailData();
        container = document.querySelector('.ha') || null; 
    } else if (isOutlook) {
        data = extractOutlookData();
        container = document.querySelector('[aria-label="Message surface"]') || null; 
    }

    if (data) {
        analyzeEmail(data, container);
    }
}

window.addEventListener('load', () => {
    setInterval(checkForEmails, 2000);
});
