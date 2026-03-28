// extension/src/popup/popup.js

document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.getElementById('protectionToggle');
    const statusText = document.querySelector('.status-text');
    const statusDot = document.querySelector('.status-dot');

    // Simulate toggle functionality visually
    toggle.addEventListener('change', (e) => {
        if (e.target.checked) {
            statusText.textContent = "Engine Online";
            statusText.style.color = "#10b981"; // Emerald
            statusDot.style.backgroundColor = "#10b981";
            statusDot.style.boxShadow = "0 0 10px rgba(16, 185, 129, 0.4)";
        } else {
            statusText.textContent = "Protection Disabled";
            statusText.style.color = "#94a3b8"; // Slate
            statusDot.style.backgroundColor = "#475569";
            statusDot.style.boxShadow = "none";
        }
    });
});
