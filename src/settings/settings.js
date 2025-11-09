// DOM Elements
const elements = {
  resumeInput: document.getElementById("resumeInput"),
  resumeCharCount: document.getElementById("resumeCharCount"),
  updateResume: document.getElementById("updateResume"),
  pageLimit: document.getElementById("pageLimit"),
  apiKeyInput: document.getElementById("apiKeyInput"),
  apiKeyStatus: document.getElementById("apiKeyStatus"),
  saveApiKey: document.getElementById("saveApiKey"),
  testApiKey: document.getElementById("testApiKey"),
  clearResume: document.getElementById("clearResume"),
  resetAllSettings: document.getElementById("resetAllSettings"),
  statusMessage: document.getElementById("statusMessage"),
};

// Initialize settings page
document.addEventListener("DOMContentLoaded", loadSettings);

function loadSettings() {
  chrome.storage.local.get(
    ["latexResume", "claudeApiKey", "pageLimit"],
    (result) => {
      // Load resume
      if (result.latexResume) {
        elements.resumeInput.value = result.latexResume;
        updateCharCount();
      }

      // Load page limit
      if (result.pageLimit) {
        elements.pageLimit.value = result.pageLimit;
      }

      // Check if API key exists
      if (result.claudeApiKey) {
        updateApiKeyStatus(true);
      }
    }
  );

  // Setup event listeners
  setupEventListeners();
}

function setupEventListeners() {
  // Resume management
  elements.resumeInput.addEventListener("input", updateCharCount);
  elements.updateResume.addEventListener("click", saveResume);

  // Preferences
  elements.pageLimit.addEventListener("change", savePageLimit);

  // API configuration
  elements.saveApiKey.addEventListener("click", saveApiKey);
  elements.testApiKey.addEventListener("click", testApiKey);

  // Danger zone
  elements.clearResume.addEventListener("click", clearResume);
  elements.resetAllSettings.addEventListener("click", resetAllSettings);
}

// Character count
function updateCharCount() {
  const count = elements.resumeInput.value.length;
  elements.resumeCharCount.textContent = `${count} characters`;
}

// Save Resume
function saveResume() {
  const resume = elements.resumeInput.value.trim();

  if (!resume) {
    showStatus("Please enter your LaTeX resume.", "error");
    return;
  }

  // Basic validation
  if (!resume.includes("\\documentclass")) {
    const proceed = confirm(
      "This doesn't look like a LaTeX document. Are you sure you want to save it?"
    );
    if (!proceed) return;
  }

  chrome.storage.local.set({ latexResume: resume }, () => {
    showStatus("Resume updated successfully!", "success");
  });
}

// Save Page Limit
function savePageLimit() {
  const limit = parseInt(elements.pageLimit.value);

  chrome.storage.local.set({ pageLimit: limit }, () => {
    showStatus("Page limit updated!", "success");
  });
}

// Save API Key
function saveApiKey() {
  const apiKey = elements.apiKeyInput.value.trim();

  if (!apiKey) {
    showStatus("Please enter your Claude API key.", "error");
    return;
  }

  // Basic validation - Claude API keys start with sk-ant-
  if (!apiKey.startsWith("sk-ant-")) {
    const proceed = confirm(
      "This doesn't look like a valid Claude API key (should start with sk-ant-). Save anyway?"
    );
    if (!proceed) return;
  }

  // Obfuscate and save
  const obfuscated = btoa(apiKey);
  chrome.storage.local.set({ claudeApiKey: obfuscated }, () => {
    showStatus("API key saved successfully!", "success");
    updateApiKeyStatus(true);
    elements.apiKeyInput.value = "";
  });
}

// Test API Key
async function testApiKey() {
  const result = await chrome.storage.local.get(["claudeApiKey"]);

  if (!result.claudeApiKey) {
    showStatus(
      "No API key configured. Please save your API key first.",
      "error"
    );
    return;
  }

  showStatus("Testing API key...", "info");

  try {
    const apiKey = atob(result.claudeApiKey);

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-5-20250929",
        max_tokens: 50,
        messages: [
          {
            role: "user",
            content: "Hello! Just testing the API connection.",
          },
        ],
      }),
    });

    if (response.ok) {
      showStatus("API key is valid and working!", "success");
    } else {
      const error = await response.json();
      showStatus(
        `API key test failed: ${error.error?.message || response.statusText}`,
        "error"
      );
    }
  } catch (error) {
    showStatus(
      "API key test failed. Please check your connection and try again.",
      "error"
    );
    console.error("API test error:", error);
  }
}

// Update API Key Status
function updateApiKeyStatus(hasKey) {
  if (hasKey) {
    elements.apiKeyStatus.className = "api-key-status has-key";
    elements.apiKeyStatus.innerHTML = `
      <span class="status-dot green"></span>
      <span>API key configured</span>
    `;
  } else {
    elements.apiKeyStatus.className = "api-key-status no-key";
    elements.apiKeyStatus.innerHTML = `
      <span class="status-dot red"></span>
      <span>No API key configured</span>
    `;
  }
}

// Clear Resume
function clearResume() {
  const confirmed = confirm(
    "Are you sure you want to clear your resume? This cannot be undone."
  );

  if (!confirmed) return;

  chrome.storage.local.set({ latexResume: "" }, () => {
    elements.resumeInput.value = "";
    updateCharCount();
    showStatus("Resume cleared.", "info");
  });
}

// Reset All Settings
function resetAllSettings() {
  const confirmed = confirm(
    "Are you sure you want to reset ALL settings? This will delete your resume, API key, and all preferences. This cannot be undone."
  );

  if (!confirmed) return;

  chrome.storage.local.clear(() => {
    elements.resumeInput.value = "";
    elements.apiKeyInput.value = "";
    elements.pageLimit.value = "1";
    updateCharCount();
    updateApiKeyStatus(false);
    showStatus("All settings have been reset.", "info");
  });
}

// Show Status Message
function showStatus(message, type) {
  elements.statusMessage.className = `status status-${type}`;
  elements.statusMessage.textContent = message;
  elements.statusMessage.classList.remove("hidden");

  setTimeout(() => {
    elements.statusMessage.classList.add("hidden");
  }, 5000);
}
