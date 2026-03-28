console.log("PhishLens X Content Script injected.");

// A simple state tracker to avoid analyzing the same email multiple times
const analyzedEmails = new Set();

function extractGmailData() {
    // Basic Gmail DOM selectors
    const subjectEl = document.querySelector('h2.hP');
    if (!subjectEl) return null; // No email currently open

    // Get the email ID or some unique identifier (e.g., from the URL hash or subject text)
    // Here we use the subject text combined with URL hash as a basic identifier
    const emailId = window.location.hash + "|" + subjectEl.innerText;
    
    if (analyzedEmails.has(emailId)) return null;

    const senderEl = document.querySelector('.gD');
    const senderEmail = senderEl ? senderEl.getAttribute('email') : '';
    const senderName = senderEl ? (senderEl.getAttribute('name') || senderEl.innerText) : '';

    // The body is often in a specific div inside an iframe or a specific class
    const bodyEls = document.querySelectorAll('.a3s.aiL');
    let body = "";
    if (bodyEls.length > 0) {
        // usually the last one is the most recent message in the thread
        body = bodyEls[bodyEls.length - 1].innerText;
    }

    // Extract URLs from the body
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
        headers: {} // Hard to get headers reliably from front-end without specific API access
    };
}

function extractOutlookData() {
    // Basic Outlook DOM selectors
    // This is a simplification; Outlook DOM changes frequently
    const subjectEl = document.querySelector('[aria-label="Subject"]');
    if (!subjectEl) return null;

    const emailId = window.location.hash + "|" + subjectEl.innerText;
    if (analyzedEmails.has(emailId)) return null;

    // Sender logic for outlook
    const senderEl = document.querySelector('.OZZyN span, .OZZyN div'); // generic guess
    const senderEmail = senderEl ? senderEl.innerText : 'unknown@unknown.com';
    const senderName = 'Unknown';

    // Body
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

    console.log("Analyzing email with PhishLens X:", data.subject);

    // Show a loading indicator
    showIndicator("PhishLens X: Analyzing email concepts...", "neutral", containerToInjectIndicator);

    // Prepare payload matching ThreatCreate schema
    const payload = {
        subject: data.subject,
        body: data.body,
        sender_email: data.sender_email,
        sender_name: data.sender_name,
        urls: data.urls,
        headers: data.headers
    };

    fetch("http://localhost:8000/api/v1/analyze", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
    })
    .then(response => {
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
    })
    .then(result => {
        console.log("PhishLens Result:", result);
        // Handle result
        if (result.verdict === "phishing") {
            showIndicator(`⚠️ WARNING: ${result.threat_category} Detected! Confidence: ${(result.confidence_score * 100).toFixed(1)}%`, "danger", containerToInjectIndicator);
        } else {
            showIndicator(`✅ Safe Email. Confidence: ${(result.confidence_score * 100).toFixed(1)}%`, "success", containerToInjectIndicator);
        }
    })
    .catch(error => {
        console.error("PhishLens Analysis Failed:", error);
         showIndicator("❌ PhishLens Analysis Failed. Verify backend is running on port 8000.", "error", containerToInjectIndicator);
    });
}

function showIndicator(message, status, containerClassOrElement) {
    // Remove existing if any
    const existing = document.getElementById("phishlens-indicator");
    if (existing) {
        existing.remove();
    }

    const indicator = document.createElement("div");
    indicator.id = "phishlens-indicator";
    indicator.textContent = message;
    
    // Add classes based on status (css will style these)
    indicator.className = `phishlens-banner phishlens-${status}`;

    // Find a place to inject. For Gmail: .ha
    let parent = null;
    if (typeof containerClassOrElement === 'string') {
        parent = document.querySelector(containerClassOrElement);
    } else if (containerClassOrElement) {
        parent = containerClassOrElement;
    }

    if (parent) {
        parent.insertBefore(indicator, parent.firstChild);
    } else {
        // Fallback: append to body top right
        indicator.style.position = 'fixed';
        indicator.style.top = '70px';
        indicator.style.right = '20px';
        indicator.style.zIndex = '999999';
        indicator.style.minWidth = '300px';
        document.body.appendChild(indicator);
    }
}

// Main observer loop
function checkForEmails() {
    const isGmail = window.location.hostname.includes('mail.google.com');
    const isOutlook = window.location.hostname.includes('outlook');

    let data = null;
    let container = null;

    if (isGmail) {
        data = extractGmailData();
        // The container holding the subject and headers in Gmail
        container = document.querySelector('.ha') || null; 
    } else if (isOutlook) {
        data = extractOutlookData();
        // Approximate container for Outlook
        container = document.querySelector('[aria-label="Message surface"]') || null; 
    }

    if (data) {
        analyzeEmail(data, container);
    }
}

// Ensure the page has fully loaded
window.addEventListener('load', () => {
    // Run periodically to catch new emails being opened in SPAs like Gmail/Outlook
    setInterval(checkForEmails, 2000);
});
