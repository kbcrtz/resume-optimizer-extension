// Application States
const AppState = {
  ONBOARDING: "onboarding",
  READY: "ready",
  EXTRACTING: "extracting",
  ANALYZING: "analyzing",
  CONFIRMING: "confirming",
  OPTIMIZING: "optimizing",
  COMPILING: "compiling",
  COMPLETE: "complete",
  ERROR: "error",
};

let currentState = AppState.ONBOARDING;
let currentJobPosting = "";
let currentMissingSkills = [];
let optimizedLatex = "";
let retryOperation = null; // Stores the operation to retry
let retryCountdown = null; // Countdown interval
let retryDelay = 30; // Default retry delay in seconds

// DOM Elements
const elements = {
  // Sections
  onboardingSection: document.getElementById("onboardingSection"),
  mainSection: document.getElementById("mainSection"),
  extractSection: document.getElementById("extractSection"),
  skillConfirmationSection: document.getElementById("skillConfirmationSection"),
  outputSection: document.getElementById("outputSection"),
  loadingSection: document.getElementById("loadingSection"),
  errorSection: document.getElementById("errorSection"),
  statusMessage: document.getElementById("statusMessage"),

  // Onboarding
  onboardingResumeInput: document.getElementById("onboardingResumeInput"),
  onboardingCharCount: document.getElementById("onboardingCharCount"),
  saveOnboardingResume: document.getElementById("saveOnboardingResume"),

  // Job Extraction
  extractJobBtn: document.getElementById("extractJobBtn"),
  manualPasteToggle: document.getElementById("manualPasteToggle"),
  manualJobInput: document.getElementById("manualJobInput"),
  manualJobCharCount: document.getElementById("manualJobCharCount"),
  useManualJob: document.getElementById("useManualJob"),
  jobPostingDisplay: document.getElementById("jobPostingDisplay"),
  jobPostingContent: document.getElementById("jobPostingContent"),
  analyzeJobBtn: document.getElementById("analyzeJobBtn"),

  // Skill Confirmation
  skillList: document.getElementById("skillList"),
  confirmAndOptimize: document.getElementById("confirmAndOptimize"),

  // Output
  pdfPreview: document.getElementById("pdfPreview"),
  latexCodeSection: document.getElementById("latexCodeSection"),
  optimizedLatexCode: document.getElementById("optimizedLatexCode"),
  latexCharCount: document.getElementById("latexCharCount"),
  downloadPDF: document.getElementById("downloadPDF"),
  copyLatex: document.getElementById("copyLatex"),
  startOver: document.getElementById("startOver"),

  // Other
  loadingMessage: document.getElementById("loadingMessage"),
  openSettings: document.getElementById("openSettings"),
};

// Initialize on popup open
document.addEventListener("DOMContentLoaded", initialize);

async function initialize() {
  // Check if user has completed onboarding
  chrome.storage.local.get(["latexResume", "isOnboarded"], (result) => {
    if (!result.latexResume || !result.isOnboarded) {
      setState(AppState.ONBOARDING);
    } else {
      setState(AppState.READY);
    }
  });

  // Setup event listeners
  setupEventListeners();
}

function setupEventListeners() {
  // Onboarding
  elements.onboardingResumeInput.addEventListener(
    "input",
    updateOnboardingCharCount
  );
  elements.saveOnboardingResume.addEventListener("click", saveOnboardingResume);

  // Job Extraction
  elements.extractJobBtn.addEventListener("click", extractJobPosting);
  elements.manualJobInput.addEventListener("input", updateManualJobCharCount);
  elements.useManualJob.addEventListener("click", useManualJobPosting);
  elements.analyzeJobBtn.addEventListener("click", analyzeJobPosting);

  // Skill Confirmation
  elements.confirmAndOptimize.addEventListener("click", optimizeResume);

  // Output
  elements.copyLatex.addEventListener("click", copyLatexToClipboard);
  elements.startOver.addEventListener("click", startOver);

  // Settings
  elements.openSettings.addEventListener("click", openSettings);
}

// Character count updates
function updateOnboardingCharCount() {
  const count = elements.onboardingResumeInput.value.length;
  elements.onboardingCharCount.textContent = `${count} characters`;
}

function updateManualJobCharCount() {
  const count = elements.manualJobInput.value.length;
  elements.manualJobCharCount.textContent = `${count} characters`;
}

// Onboarding flow
async function saveOnboardingResume() {
  const resume = elements.onboardingResumeInput.value.trim();

  if (!resume) {
    showStatus("Please paste your LaTeX resume code.", "error");
    return;
  }

  // Basic validation
  if (
    !resume.includes("\\documentclass") ||
    !resume.includes("\\end{document}")
  ) {
    const proceed = confirm(
      "This doesn't look like a complete LaTeX document. Save anyway?"
    );
    if (!proceed) return;
  }

  // Save to storage
  chrome.storage.local.set(
    {
      latexResume: resume,
      isOnboarded: true,
    },
    () => {
      showStatus("Resume saved successfully!", "success");
      setTimeout(() => {
        setState(AppState.READY);
      }, 1000);
    }
  );
}

// Job Posting Extraction
async function extractJobPosting() {
  setState(AppState.EXTRACTING);

  try {
    // Get current tab URL
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    const url = tabs[0].url;

    if (
      !url ||
      url.startsWith("chrome://") ||
      url.startsWith("chrome-extension://")
    ) {
      throw new Error(
        "Cannot extract from this page. Please navigate to a job posting."
      );
    }

    // Call Jina AI
    const jinaUrl = `https://r.jina.ai/${url}`;
    const response = await fetch(jinaUrl, {
      method: "GET",
      headers: {
        Accept: "text/plain",
      },
    });

    if (!response.ok) {
      throw new Error(`Extraction failed: ${response.status}`);
    }

    const text = await response.text();
    const cleanedText = cleanJobText(text);

    if (!cleanedText || cleanedText.length < 50) {
      throw new Error("Could not extract meaningful content from this page.");
    }

    currentJobPosting = cleanedText;
    displayJobPosting(cleanedText);
    setState(AppState.READY);
  } catch (error) {
    console.error("Extraction error:", error);
    showStatus(error.message, "error");
    // Show manual paste option
    elements.manualPasteToggle.classList.remove("hidden");
    setState(AppState.READY);
  }
}

function cleanJobText(text) {
  // Remove excessive whitespace and clean up
  return text
    .replace(/\n{3,}/g, "\n\n")
    .replace(/\t/g, " ")
    .replace(/ {2,}/g, " ")
    .trim();
}

function useManualJobPosting() {
  const jobText = elements.manualJobInput.value.trim();

  if (!jobText) {
    showStatus("Please paste a job description.", "error");
    return;
  }

  if (jobText.length < 50) {
    showStatus(
      "This job description seems too short. Please paste the complete posting.",
      "error"
    );
    return;
  }

  currentJobPosting = jobText;
  displayJobPosting(jobText);
  elements.manualPasteToggle.classList.add("hidden");
}

function displayJobPosting(text) {
  elements.jobPostingContent.textContent =
    text.substring(0, 500) + (text.length > 500 ? "..." : "");
  elements.jobPostingDisplay.classList.remove("hidden");
  showStatus("Job posting loaded successfully!", "success");
}

// Analyze Job Posting
async function analyzeJobPosting() {
  if (!currentJobPosting) {
    showStatus("Please extract or paste a job description first.", "error");
    return;
  }

  setState(AppState.ANALYZING);

  try {
    // Get stored resume and API key
    const result = await chrome.storage.local.get([
      "latexResume",
      "claudeApiKey",
    ]);

    if (!result.claudeApiKey) {
      throw new Error("Please add your Claude API key in settings first.");
    }

    const apiKey = atob(result.claudeApiKey);
    const resume = result.latexResume;

    // Call Claude API for initial analysis
    const missingSkills = await analyzeWithClaude(
      resume,
      currentJobPosting,
      apiKey
    );

    if (!missingSkills || missingSkills.length === 0) {
      showStatus(
        "Great! Your resume already includes all the key skills from this job posting.",
        "success"
      );
      setState(AppState.READY);
      return;
    }

    currentMissingSkills = missingSkills;
    displaySkillCheckboxes(missingSkills);
    setState(AppState.CONFIRMING);
  } catch (error) {
    console.error("Analysis error:", error);
    handleError(error, "analysis");
  }
}

async function analyzeWithClaude(resume, jobPosting, apiKey) {
  const prompt = `TASK: Analyze job posting and identify missing skills from resume.

LaTeX Resume:
${resume}

Job Posting:
${jobPosting}

MATCHING RULES:
- Consider semantic equivalence (e.g., "JavaScript" = "JS", "React.js" = "React")
- Only flag truly missing skills, not different phrasings
- Prioritize skills from "Required" or "Must have" sections
- Focus on concrete, verifiable skills (not soft skills)

RELEVANCE CRITERIA:
- HIGH: Explicitly required, mentioned multiple times, or in job title
- MEDIUM: Preferred/nice-to-have, mentioned once in requirements
- LOW: Mentioned in "about us" or tangentially related

OUTPUT: Return ONLY valid JSON (no markdown, no code fences, no explanation):
{
  "missing_skills": [
    {
      "skill": "Docker",
      "category": "DevOps Tool",
      "relevance": "high"
    }
  ]
}

Categories: "Programming Language", "Framework", "Database", "Cloud Platform", "DevOps Tool", "Soft Skill", etc.

If no missing skills: {"missing_skills": []}`;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 2048,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || `API error: ${response.status}`);
  }

  const data = await response.json();
  const content = data.content[0].text;

  // Parse JSON response - strip markdown if present
  let jsonText = content.trim();
  jsonText = jsonText.replace(/```json\n?/g, "").replace(/```\n?/g, "");

  const jsonMatch = jsonText.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Invalid response format from AI");
  }

  const parsed = JSON.parse(jsonMatch[0]);
  return parsed.missing_skills || [];
}

// Display Skill Checkboxes
function displaySkillCheckboxes(skills) {
  elements.skillList.innerHTML = "";

  skills.forEach((skill, index) => {
    const label = document.createElement("label");
    label.className = "skill-item";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.name = "skill";
    checkbox.value = skill.skill;
    checkbox.dataset.category = skill.category;
    checkbox.dataset.index = index;

    const skillName = document.createElement("span");
    skillName.className = "skill-name";
    skillName.textContent = skill.skill;

    const badge = document.createElement("span");
    badge.className = `badge badge-${skill.relevance}`;
    badge.textContent =
      skill.relevance === "high"
        ? "High Priority"
        : skill.relevance === "medium"
        ? "Medium Priority"
        : "Low Priority";

    label.appendChild(checkbox);
    label.appendChild(skillName);
    label.appendChild(badge);
    elements.skillList.appendChild(label);

    // Enable optimize button when any checkbox is interacted with
    checkbox.addEventListener("change", () => {
      elements.confirmAndOptimize.disabled = false;
    });
  });
}

function getSelectedSkills() {
  const checkboxes = document.querySelectorAll('input[name="skill"]:checked');
  return Array.from(checkboxes).map((cb) => cb.value);
}

function getRejectedSkills() {
  const checkboxes = document.querySelectorAll(
    'input[name="skill"]:not(:checked)'
  );
  return Array.from(checkboxes).map((cb) => cb.value);
}

// Optimize Resume
async function optimizeResume() {
  setState(AppState.OPTIMIZING);

  try {
    const confirmedSkills = getSelectedSkills();
    const rejectedSkills = getRejectedSkills();

    // Get stored data
    const result = await chrome.storage.local.get([
      "latexResume",
      "claudeApiKey",
      "pageLimit",
    ]);
    const apiKey = atob(result.claudeApiKey);
    const resume = result.latexResume;
    const pageLimit = result.pageLimit || 1;

    // Call Claude for final optimization
    optimizedLatex = await optimizeWithClaude(
      resume,
      currentJobPosting,
      confirmedSkills,
      rejectedSkills,
      pageLimit,
      apiKey
    );

    // Display the LaTeX code
    elements.optimizedLatexCode.value = optimizedLatex;
    elements.latexCharCount.textContent = `${optimizedLatex.length} characters`;
    elements.latexCodeSection.classList.remove("hidden");

    // Add Overleaf button
    addOverleafButton();

    setState(AppState.COMPLETE);
    showStatus(
      "Resume optimized! Copy the LaTeX code or open in Overleaf.",
      "success"
    );
  } catch (error) {
    console.error("Optimization error:", error);
    handleError(error, "optimization");
  }
}

async function optimizeWithClaude(
  resume,
  jobPosting,
  confirmedSkills,
  rejectedSkills,
  pageLimit,
  apiKey
) {
  const prompt = `TASK: Optimize LaTeX resume for job application.

INPUT:
Resume (LaTeX):
${resume}

Job Posting:
${jobPosting}

Skills to integrate: ${confirmedSkills.join(", ") || "NONE"}
Skills to exclude: ${rejectedSkills.join(", ") || "NONE"}

OPTIMIZATION STRATEGY:

1. CONTENT PRIORITIZATION:
- Reorder bullet points to lead with most job-relevant accomplishments
- Emphasize projects and experience matching job requirements
- Use keywords from job posting naturally in descriptions
- Lead with quantified achievements where possible

2. SKILL INTEGRATION:
${
  confirmedSkills.length > 0
    ? `- Add to skills section: ${confirmedSkills.join(", ")}
- Weave into relevant project descriptions naturally
- Example: "Deployed microservices using Docker" not just listing "Docker"`
    : "- Do NOT add any skills not already present"
}
${rejectedSkills.length > 0 ? `- NEVER add: ${rejectedSkills.join(", ")}` : ""}

3. STRICT PRESERVATION RULES:
- Do NOT fabricate experience, dates, or accomplishments
- Do NOT remove existing content unless absolutely necessary for page limit
- Do NOT delete any projects, jobs, or experience sections
- Preserve ALL existing skills and technologies already listed
- Maintain original LaTeX structure, packages, fonts, and margins

4. PAGE LIMIT: EXACTLY ${pageLimit} PAGE(S)

${
  pageLimit === 1
    ? `ONE PAGE STRATEGY - SPACING OVER CONTENT REMOVAL:

Primary approach: ADJUST SPACING, NOT CONTENT

Required spacing modifications:
\\usepackage{enumitem} % Add if not present
\\usepackage{titlesec} % Add if not present

\\setlength{\\parskip}{0pt}
\\setlength{\\parindent}{0pt}

% Tighten section spacing
\\titlespacing*{\\section}{0pt}{6pt}{3pt}
\\titlespacing*{\\subsection}{0pt}{4pt}{2pt}

% Compact lists - use for ALL itemize/enumerate
\\begin{itemize}[nosep,leftmargin=12pt,topsep=0pt,parsep=0pt,itemsep=1pt]

% Reduce line spacing slightly
\\linespread{0.95}

Content modifications (ONLY if spacing adjustments aren't enough):
- Shorten bullet points ONLY if they exceed 2 lines
- Combine similar accomplishments if logical
- Keep ALL projects, jobs, education, and skills
- Prioritize keeping technical details and quantifiable achievements

CRITICAL: Try spacing adjustments FIRST. Only modify content as last resort.
Better to have tight spacing than missing information.`
    : `${pageLimit} PAGE STRATEGY:
- Use appropriate spacing for ${pageLimit} pages
- Maintain professional appearance with comfortable spacing
- Ensure content doesn't exceed ${pageLimit} pages`
}

5. LATEX QUALITY REQUIREMENTS:
- Code must compile without errors using pdflatex
- No unwanted indentation
- Consistent formatting throughout
- All braces and environments properly closed
- Clean, well-structured LaTeX code
- Proper use of spacing commands

OUTPUT FORMAT:
Return ONLY the complete LaTeX code.
- Start with \\documentclass
- End with \\end{document}
- NO markdown code fences (no \`\`\`)
- NO explanations before or after
- NO comments outside the LaTeX
- Must compile with pdflatex
- Must be EXACTLY ${pageLimit} page(s)

FINAL REMINDER: Prioritize SPACING adjustments over CONTENT removal. Keep all meaningful information.`;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 8192,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || `API error: ${response.status}`);
  }

  const data = await response.json();
  let latex = data.content[0].text;

  // Aggressive cleaning - remove any markdown artifacts
  latex = latex
    .replace(/```latex\n?/g, "")
    .replace(/```\n?/g, "")
    .trim();

  // Remove any leading/trailing non-LaTeX text
  const docStart = latex.indexOf("\\documentclass");
  const docEnd =
    latex.lastIndexOf("\\end{document}") + "\\end{document}".length;

  if (docStart !== -1 && docEnd > docStart) {
    latex = latex.substring(docStart, docEnd);
  }

  // Validate structure
  if (
    !latex.includes("\\documentclass") ||
    !latex.includes("\\end{document}")
  ) {
    throw new Error("Invalid LaTeX structure in generated code");
  }

  return latex;
}

// Add Overleaf button for manual compilation
function addOverleafButton() {
  if (!document.getElementById("openInOverleaf")) {
    const overleafBtn = document.createElement("button");
    overleafBtn.id = "openInOverleaf";
    overleafBtn.className = "btn btn-primary";
    overleafBtn.innerHTML = "📝 Open in Overleaf";
    overleafBtn.onclick = openInOverleaf;

    const buttonGroup = elements.copyLatex.parentElement;
    buttonGroup.insertBefore(overleafBtn, elements.copyLatex);
  }
}

function openInOverleaf() {
  // Create a form to submit to Overleaf
  const form = document.createElement("form");
  form.method = "POST";
  form.action = "https://www.overleaf.com/docs";
  form.target = "_blank";

  const input = document.createElement("input");
  input.type = "hidden";
  input.name = "snip";
  input.value = optimizedLatex;

  form.appendChild(input);
  document.body.appendChild(form);
  form.submit();
  document.body.removeChild(form);

  showStatus("Opening in Overleaf...", "success");
}

// Copy LaTeX to Clipboard
async function copyLatexToClipboard() {
  try {
    await navigator.clipboard.writeText(optimizedLatex);
    showStatus("LaTeX code copied to clipboard!", "success");
  } catch (error) {
    // Fallback for older browsers
    const textArea = document.createElement("textarea");
    textArea.value = optimizedLatex;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand("copy");
    document.body.removeChild(textArea);
    showStatus("LaTeX code copied to clipboard!", "success");
  }
}

// Start Over
function startOver() {
  currentJobPosting = "";
  currentMissingSkills = [];
  optimizedLatex = "";

  elements.manualJobInput.value = "";
  elements.jobPostingDisplay.classList.add("hidden");
  elements.manualPasteToggle.classList.add("hidden");

  setState(AppState.READY);
  showStatus("Ready to optimize another resume!", "info");
}

// Open Settings
function openSettings() {
  chrome.runtime.openOptionsPage();
}

// State Management
function setState(newState, data = {}) {
  currentState = newState;
  updateUI(newState, data);
}

function updateUI(state, data) {
  // Hide all sections
  hideAllSections();

  switch (state) {
    case AppState.ONBOARDING:
      elements.onboardingSection.classList.remove("hidden");
      break;

    case AppState.READY:
      elements.mainSection.classList.remove("hidden");
      elements.extractSection.classList.remove("hidden");
      break;

    case AppState.EXTRACTING:
      elements.mainSection.classList.remove("hidden");
      showLoadingState("Extracting job posting from page...");
      break;

    case AppState.ANALYZING:
      elements.mainSection.classList.remove("hidden");
      showLoadingState("Analyzing job requirements with AI...");
      break;

    case AppState.CONFIRMING:
      elements.mainSection.classList.remove("hidden");
      elements.skillConfirmationSection.classList.remove("hidden");
      elements.extractSection.classList.remove("hidden");
      break;

    case AppState.OPTIMIZING:
      elements.mainSection.classList.remove("hidden");
      showLoadingState("Optimizing your resume with AI...");
      break;

    case AppState.COMPILING:
      elements.mainSection.classList.remove("hidden");
      showLoadingState("Compiling LaTeX to PDF...");
      break;

    case AppState.COMPLETE:
      elements.mainSection.classList.remove("hidden");
      elements.outputSection.classList.remove("hidden");
      break;

    case AppState.ERROR:
      elements.mainSection.classList.remove("hidden");
      elements.errorSection.classList.remove("hidden");
      break;
  }
}

function hideAllSections() {
  elements.onboardingSection.classList.add("hidden");
  elements.extractSection.classList.add("hidden");
  elements.skillConfirmationSection.classList.add("hidden");
  elements.outputSection.classList.add("hidden");
  elements.loadingSection.classList.add("hidden");
  elements.errorSection.classList.add("hidden");
}

function showLoadingState(message) {
  elements.loadingSection.classList.remove("hidden");
  elements.loadingMessage.textContent = message;
}

function showStatus(message, type) {
  elements.statusMessage.className = `status status-${type}`;
  elements.statusMessage.textContent = message;
  elements.statusMessage.classList.remove("hidden");

  // Keep warning messages visible longer
  const duration = type === "warning" ? 10000 : 5000;

  setTimeout(() => {
    elements.statusMessage.classList.add("hidden");
  }, duration);
}

// Error Handling
function handleError(error, context) {
  console.error(`Error in ${context}:`, error);

  const ErrorMessages = {
    JINA_FAILED: "Could not extract job posting. Please paste it manually.",
    CLAUDE_AUTH:
      "Invalid API key. Please check your Claude API key in settings.",
    CLAUDE_RATE_LIMIT: "Too many requests. Please wait a moment and try again.",
    CLAUDE_NETWORK: "Network error. Please check your internet connection.",
    LATEX_COMPILE:
      "LaTeX compilation failed. You can copy the code and compile manually in Overleaf.",
    NO_RESUME: "Please add your LaTeX resume in settings first.",
    INVALID_LATEX:
      "The generated LaTeX code appears invalid. Please review manually.",
    GENERIC: "An unexpected error occurred. Please try again.",
  };

  let userMessage = ErrorMessages.GENERIC;
  let isRateLimit = false;

  if (
    error.message.includes("401") ||
    error.message.includes("authentication") ||
    error.message.includes("API key")
  ) {
    userMessage = ErrorMessages.CLAUDE_AUTH;
  } else if (error.message.includes("429") || error.message.includes("rate")) {
    userMessage = ErrorMessages.CLAUDE_RATE_LIMIT;
    isRateLimit = true;
    // Store the operation to retry
    retryOperation =
      context === "analysis" ? analyzeJobPosting : optimizeResume;
    console.log(
      "Rate limit detected! Context:",
      context,
      "Retry operation set to:",
      retryOperation.name
    );
  } else if (
    error.message.includes("network") ||
    error.message.includes("fetch")
  ) {
    userMessage = ErrorMessages.CLAUDE_NETWORK;
  } else if (context === "compilation") {
    userMessage = ErrorMessages.LATEX_COMPILE;
  } else if (error.message.includes("Invalid LaTeX")) {
    userMessage = ErrorMessages.INVALID_LATEX;
  } else if (error.message) {
    userMessage = error.message;
  }

  showErrorUI(userMessage, isRateLimit);
  setState(AppState.ERROR);
}

// Retry with countdown
async function retryWithDelay() {
  console.log("retryWithDelay called, retryOperation:", retryOperation);

  if (!retryOperation) {
    console.log("No retry operation stored, reloading page");
    location.reload();
    return;
  }

  // Show loading state with countdown
  const retryBtn = document.getElementById("retryBtn");
  const countdownDisplay = document.getElementById("countdownDisplay");

  if (retryBtn) {
    retryBtn.disabled = true;
    console.log("Retry button disabled");
  }

  let secondsLeft = retryDelay;

  // Update countdown display
  if (countdownDisplay) {
    countdownDisplay.classList.remove("hidden");
    console.log("Countdown display shown");
  }

  showStatus(`Waiting ${secondsLeft} seconds before retrying...`, "info");

  // Hide error section and show loading state
  elements.errorSection.classList.add("hidden");
  elements.loadingSection.classList.remove("hidden");
  elements.loadingMessage.textContent = `Waiting to retry... ${secondsLeft}s remaining`;

  // Countdown timer
  retryCountdown = setInterval(() => {
    secondsLeft--;
    console.log(`Countdown: ${secondsLeft}s remaining`);

    if (secondsLeft > 0) {
      elements.loadingMessage.textContent = `Waiting to retry... ${secondsLeft}s remaining`;
    } else {
      clearInterval(retryCountdown);
      retryCountdown = null;

      // Execute the retry
      console.log("Countdown complete, executing retry operation");
      elements.loadingMessage.textContent = "Retrying now...";

      setTimeout(() => {
        const operation = retryOperation;
        retryOperation = null; // Clear after storing
        console.log("Calling stored operation:", operation.name);
        operation(); // Execute the stored operation
      }, 500);
    }
  }, 1000);
}

// Cancel retry countdown
function cancelRetry() {
  console.log("cancelRetry called");

  if (retryCountdown) {
    clearInterval(retryCountdown);
    retryCountdown = null;
    console.log("Countdown cleared");
  }

  retryOperation = null;
  console.log("Retry operation cleared");

  setState(AppState.READY);
  showStatus("Retry cancelled", "info");
}

function showErrorUI(errorMessage, isRateLimit = false) {
  console.log("showErrorUI called, isRateLimit:", isRateLimit);

  if (isRateLimit) {
    // Show rate limit specific UI with countdown option
    console.log("Creating rate limit error UI");
    elements.errorSection.innerHTML = `
      <div class="error-container">
        <div class="error-icon">⏱️</div>
        <h3>API Rate Limit Reached</h3>
        <p>${errorMessage}</p>
        <p class="info-text">Click "Try Again" to wait ${retryDelay} seconds and automatically retry your request.</p>
        <div id="countdownDisplay" class="hidden countdown-text">
          Retrying in <span id="countdownSeconds">${retryDelay}</span> seconds...
        </div>
        <div class="button-group">
          <button id="retryBtn" class="btn btn-primary">
            Try Again (${retryDelay}s wait)
          </button>
          <button id="cancelRetryBtn" class="btn btn-secondary">
            Cancel
          </button>
        </div>
      </div>
    `;

    // Attach event listeners to dynamically created buttons
    setTimeout(() => {
      const retryBtn = document.getElementById("retryBtn");
      const cancelBtn = document.getElementById("cancelRetryBtn");

      console.log(
        "Attaching event listeners - retryBtn:",
        retryBtn,
        "cancelBtn:",
        cancelBtn
      );

      if (retryBtn) {
        retryBtn.addEventListener("click", retryWithDelay);
        console.log("Retry button event listener attached");
      } else {
        console.error("Retry button not found!");
      }

      if (cancelBtn) {
        cancelBtn.addEventListener("click", cancelRetry);
        console.log("Cancel button event listener attached");
      } else {
        console.error("Cancel button not found!");
      }
    }, 0);
  } else {
    // Show generic error UI
    elements.errorSection.innerHTML = `
      <div class="error-container">
        <div class="error-icon">⚠️</div>
        <h3>Something went wrong</h3>
        <p>${errorMessage}</p>
        <div class="button-group">
          <button id="genericRetryBtn" class="btn btn-primary">
            Try Again
          </button>
          <button id="openSettingsBtn" class="btn btn-secondary">
            Open Settings
          </button>
        </div>
      </div>
    `;

    // Attach event listeners to dynamically created buttons
    setTimeout(() => {
      const genericRetryBtn = document.getElementById("genericRetryBtn");
      const openSettingsBtn = document.getElementById("openSettingsBtn");

      if (genericRetryBtn) {
        genericRetryBtn.addEventListener("click", () => location.reload());
      }

      if (openSettingsBtn) {
        openSettingsBtn.addEventListener("click", openSettings);
      }
    }, 0);
  }
}
