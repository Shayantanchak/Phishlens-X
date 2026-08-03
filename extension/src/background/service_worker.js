console.log("PhishLens X Service Worker active.");

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "analyzeEmail") {
        const CLOUD_API_URL = "https://phishlens-x.onrender.com/api/v1/analyze";
        const LOCAL_API_URL = "http://localhost:8000/api/v1/analyze";

        console.log("[PhishLens-Worker] Sending threat analysis request for:", request.payload.subject);

        fetch(CLOUD_API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(request.payload)
        })
        .then(res => {
            if (!res.ok) throw new Error("Cloud HTTP error " + res.status);
            return res.json();
        })
        .catch(err => {
            console.log("[PhishLens-Worker] Cloud request failed, trying local fallback:", err);
            return fetch(LOCAL_API_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(request.payload)
            }).then(res => {
                if (!res.ok) throw new Error("Local HTTP error " + res.status);
                return res.json();
            });
        })
        .then(data => {
            sendResponse({ success: true, data: data });
        })
        .catch(err => {
            console.error("[PhishLens-Worker] Both Cloud and Local requests failed:", err);
            sendResponse({ success: false, error: err.toString() });
        });

        return true; // Asynchronous sendResponse handler
    }
});
