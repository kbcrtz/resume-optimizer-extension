// Background service worker for LaTeX Resume Optimizer

// Listen for extension icon click to open side panel
chrome.action.onClicked.addListener((tab) => {
  chrome.sidePanel.open({ windowId: tab.windowId });
});

// Listen for extension installation
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === "install") {
    console.log("LaTeX Resume Optimizer installed!");

    // Set default preferences
    chrome.storage.local.set({
      pageLimit: 1,
      isOnboarded: false,
    });

    // Open the side panel to guide user through onboarding
    chrome.sidePanel.setOptions({
      enabled: true
    });
  }
});

// Listen for messages from popup or content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "ping") {
    sendResponse({ status: "ok" });
  }

  // Add more message handlers as needed
  return true; // Keep the message channel open for async responses
});

// Handle any errors
self.addEventListener("error", (event) => {
  console.error("Background service worker error:", event.error);
});
