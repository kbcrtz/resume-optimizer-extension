# LaTeX Resume Optimizer Chrome Extension - Technical Specification

## Project Overview

Build a Chrome extension that automatically optimizes LaTeX resumes for specific job postings using AI analysis, interactive skill confirmation, and PDF compilation.

---

## Core Functionality

### User Flow
1. User installs extension and provides initial LaTeX resume (first-time setup)
2. User navigates to any job posting webpage
3. User clicks extension icon and clicks "Extract Job Posting"
4. Extension scrapes job posting using Jina AI
5. Extension analyzes job posting against user's LaTeX resume using Claude API
6. Claude identifies skills/technologies in job posting NOT currently on resume
7. Extension displays interactive checkboxes for user to confirm/deny experience with each missing skill
8. User selects which skills they actually have experience with
9. Extension sends user selections back to Claude for final optimization
10. Claude returns optimized LaTeX code
11. Extension compiles LaTeX to PDF
12. User can preview and download optimized PDF resume

---

## Technical Requirements

### Tech Stack
- **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES6+)
- **Extension**: Chrome Extension Manifest V3
- **APIs**: 
  - Jina AI Reader API (https://r.jina.ai/)
  - Claude API (Anthropic)
  - LaTeX Compilation Service (latexonline.cc or similar)
- **Storage**: Chrome Storage API

### File Structure
```
latex-resume-optimizer/
├── manifest.json           # Extension configuration
├── popup.html              # Main popup UI
├── popup.js                # Main popup logic
├── popup.css               # Popup styling
├── settings.html           # Settings page
├── settings.js             # Settings page logic
├── settings.css            # Settings styling
├── background.js           # Background service worker for API calls
├── icon-16.png             # Extension icon 16x16
├── icon-48.png             # Extension icon 48x48
├── icon-128.png            # Extension icon 128x128
└── README.md               # User documentation
```

---

## Detailed Feature Specifications

### 1. First-Time Setup & Onboarding

**Trigger**: User opens extension for the first time (no saved resume in storage)

**UI Requirements**:
- Welcome screen with clear instructions
- Large textarea for pasting LaTeX resume code
- "Save Resume" button
- Helper text: "Paste your complete LaTeX resume code here. You can change this later in settings."

**Functionality**:
```javascript
// Check for existing resume on popup open
chrome.storage.local.get(['latexResume'], (result) => {
  if (!result.latexResume) {
    // Show onboarding screen
    showOnboardingUI();
  } else {
    // Show main interface
    showMainUI();
  }
});
```

**Storage**:
- Save LaTeX resume to `chrome.storage.local`
- Key: `latexResume`
- Set flag: `isOnboarded: true`

---

### 2. Settings Page

**Access**: Click "Settings" button in main popup OR right-click extension icon → Options

**UI Components**:
1. **Resume Management Section**:
   - Large textarea showing current LaTeX resume
   - "Update Resume" button
   - Character count display
   
2. **Preferences Section**:
   - Dropdown for page limit:
     - Options: "1 page", "2 pages", "3 pages"
     - Default: "1 page"
   - Label: "Target resume length"
   
3. **API Configuration**:
   - Password input for Claude API key
   - "Save API Key" button
   - Link to: https://console.anthropic.com/
   
4. **Danger Zone**:
   - "Reset All Settings" button (with confirmation dialog)
   - "Clear Resume" button (with confirmation dialog)

**Storage Keys**:
```javascript
{
  latexResume: "string",      // Full LaTeX code
  claudeApiKey: "string",     // Encrypted API key
  pageLimit: 1,               // Number (1, 2, or 3)
  isOnboarded: true           // Boolean
}
```

---

### 3. Job Posting Extraction with Jina AI

**UI Elements**:
- Button: "Extract Job Posting from This Page"
- Status indicator showing extraction progress
- Textarea displaying extracted job description (read-only)
- Manual paste option: "Or paste job description manually"

**API Integration**:
```javascript
async function extractJobPosting(url) {
  const jinaUrl = `https://r.jina.ai/${url}`;
  
  try {
    const response = await fetch(jinaUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error(`Jina API error: ${response.status}`);
    }
    
    const text = await response.text();
    return cleanJobText(text);
  } catch (error) {
    console.error('Extraction failed:', error);
    throw error;
  }
}

// Get current tab URL
chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  const url = tabs[0].url;
  extractJobPosting(url);
});
```

**Error Handling**:
- If extraction fails: Show error message + enable manual paste
- If no meaningful content: "Could not extract job description. Please paste manually."
- Display character count of extracted text

---

### 4. Claude API Integration - Initial Analysis

**Purpose**: Analyze job posting against resume and identify missing skills

**Prompt Template**:
```
You are a resume optimization assistant. Analyze the job posting and compare it to the candidate's LaTeX resume.

TASK 1: Identify skills, technologies, and qualifications mentioned in the job posting that are NOT currently in the resume.

LaTeX Resume:
${latexResume}

Job Posting:
${jobPosting}

Return ONLY a JSON object with this exact structure:
{
  "missing_skills": [
    {
      "skill": "Docker",
      "category": "Technology",
      "relevance": "high"
    },
    {
      "skill": "AWS",
      "category": "Technology", 
      "relevance": "medium"
    }
  ]
}

Include only skills that are explicitly mentioned or clearly required. Do not infer or assume skills.
```

**API Call**:
```javascript
async function analyzeResume(latexResume, jobPosting, apiKey) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 2048,
      messages: [{
        role: 'user',
        content: analysisPrompt
      }]
    })
  });
  
  const data = await response.json();
  return JSON.parse(data.content[0].text);
}
```

**Response Handling**:
- Parse JSON response
- Extract `missing_skills` array
- Pass to checkbox UI generator

---

### 5. Interactive Skill Confirmation UI

**UI Requirements**:
- Section header: "The job posting mentions these skills not currently on your resume:"
- Generate checkbox for each missing skill
- Group by category if possible (Technologies, Soft Skills, etc.)
- Show relevance indicator (high/medium/low) as visual badge
- "Confirm & Optimize Resume" button (disabled until at least one interaction)

**HTML Structure**:
```html
<div id="skillConfirmation" class="skill-section">
  <h3>Confirm Your Experience</h3>
  <p class="helper-text">Select the skills you actually have experience with. Only selected skills will be added to your resume.</p>
  
  <div class="skill-list">
    <!-- Dynamically generated -->
    <label class="skill-item">
      <input type="checkbox" name="skill" value="Docker" data-category="Technology">
      <span class="skill-name">Docker</span>
      <span class="badge badge-high">High Priority</span>
    </label>
    
    <label class="skill-item">
      <input type="checkbox" name="skill" value="AWS" data-category="Technology">
      <span class="skill-name">AWS</span>
      <span class="badge badge-medium">Medium Priority</span>
    </label>
  </div>
  
  <button id="confirmAndOptimize" class="primary-btn">
    Optimize Resume with Selected Skills
  </button>
</div>
```

**JavaScript Logic**:
```javascript
function displaySkillCheckboxes(missingSkills) {
  const container = document.getElementById('skillList');
  container.innerHTML = '';
  
  missingSkills.forEach(skill => {
    const label = document.createElement('label');
    label.className = 'skill-item';
    
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.value = skill.skill;
    checkbox.dataset.category = skill.category;
    
    const skillName = document.createElement('span');
    skillName.className = 'skill-name';
    skillName.textContent = skill.skill;
    
    const badge = document.createElement('span');
    badge.className = `badge badge-${skill.relevance}`;
    badge.textContent = skill.relevance === 'high' ? 'High Priority' : 
                        skill.relevance === 'medium' ? 'Medium Priority' : 'Low Priority';
    
    label.appendChild(checkbox);
    label.appendChild(skillName);
    label.appendChild(badge);
    container.appendChild(label);
  });
  
  document.getElementById('skillConfirmation').style.display = 'block';
}

function getSelectedSkills() {
  const checkboxes = document.querySelectorAll('input[name="skill"]:checked');
  return Array.from(checkboxes).map(cb => cb.value);
}

function getRejectedSkills() {
  const checkboxes = document.querySelectorAll('input[name="skill"]:not(:checked)');
  return Array.from(checkboxes).map(cb => cb.value);
}
```

---

### 6. Claude API Integration - Final Optimization

**Purpose**: Optimize LaTeX resume with user-confirmed skills and job requirements

**Prompt Template**:
```
I need help optimizing my LaTeX resume for a specific job application. Please follow these guidelines:

Input:
* My current LaTeX resume: 
${latexResume}

* Target job posting: 
${jobPosting}

* Skills user CONFIRMED they have experience with: ${confirmedSkills.join(', ')}
* Skills user DOES NOT have experience with: ${rejectedSkills.join(', ')}

Optimization Instructions:
1. Analyze the job requirements and identify key skills, technologies, and qualifications mentioned
2. Reorder and emphasize relevant experience, projects, and skills that match the job posting
3. Highlight matching keywords by ensuring relevant technologies and frameworks from my resume are prominently placed
4. Add ONLY the skills the user confirmed: ${confirmedSkills.join(', ')}
5. DO NOT add any of these skills: ${rejectedSkills.join(', ')}
6. DO NOT fabricate or add any other information that isn't already in the resume
7. Maintain professional formatting and ensure the LaTeX compiles correctly
8. Keep the same structure unless reordering would significantly improve relevance
9. Target resume length: ${pageLimit} page(s) - adjust content density accordingly

Output Requirements:
* Provide ONLY the complete, optimized LaTeX code
* Ensure all LaTeX syntax is valid and will compile
* Do NOT include any explanations, markdown formatting, or text outside the LaTeX code
* Start with \documentclass and end with \end{document}

Please proceed with the optimization.
```

**API Call**:
```javascript
async function optimizeResume(latexResume, jobPosting, confirmedSkills, rejectedSkills, pageLimit, apiKey) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 8192,  // Longer for full LaTeX output
      messages: [{
        role: 'user',
        content: optimizationPrompt
      }]
    })
  });
  
  const data = await response.json();
  return data.content[0].text;
}
```

**Response Processing**:
- Extract LaTeX code from response
- Remove any markdown code fences (```latex ... ```)
- Validate LaTeX structure (starts with \documentclass, ends with \end{document})
- Display in textarea for user review
- Pass to LaTeX compiler

---

### 7. LaTeX Compilation to PDF

**Approach**: Use external compilation service (latexonline.cc)

**Implementation**:
```javascript
async function compileLatexToPDF(latexCode) {
  // Option 1: latexonline.cc
  const formData = new FormData();
  formData.append('filecontents[]', new Blob([latexCode], { type: 'text/plain' }), 'resume.tex');
  formData.append('filename[]', 'resume.tex');
  
  try {
    const response = await fetch('https://latexonline.cc/compile', {
      method: 'POST',
      body: formData
    });
    
    if (!response.ok) {
      throw new Error('LaTeX compilation failed');
    }
    
    const pdfBlob = await response.blob();
    return pdfBlob;
    
  } catch (error) {
    console.error('Compilation error:', error);
    throw new Error('Could not compile LaTeX. Please check the code for errors.');
  }
}

// Alternative: Use direct URL approach
async function compileLatexToPDF_Alternative(latexCode) {
  const encodedLatex = encodeURIComponent(latexCode);
  const url = `https://latexonline.cc/compile?text=${encodedLatex}`;
  
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Compilation failed');
  }
  
  return await response.blob();
}
```

**Error Handling**:
- If compilation fails: Show LaTeX code to user with error message
- Suggest user copy code and compile in Overleaf manually
- Provide Overleaf link: https://www.overleaf.com/project
- Log LaTeX errors to console for debugging

---

### 8. PDF Preview and Download

**UI Components**:
1. **Preview Section**:
   - Embedded PDF viewer (iframe or object tag)
   - Zoom controls
   - Full-screen option
   
2. **Action Buttons**:
   - "Download PDF" - saves file to downloads folder
   - "Copy LaTeX Code" - copies optimized code to clipboard
   - "Start Over" - resets to job extraction step
   
3. **Summary Section**:
   - "Changes Made:" expandable section
   - List of modifications

**Implementation**:
```javascript
function displayPDF(pdfBlob, optimizedLatex) {
  // Create object URL for preview
  const pdfUrl = URL.createObjectURL(pdfBlob);
  
  // Display in iframe
  const preview = document.getElementById('pdfPreview');
  preview.innerHTML = `
    <iframe src="${pdfUrl}" width="100%" height="600px"></iframe>
  `;
  
  // Setup download button
  const downloadBtn = document.getElementById('downloadPDF');
  downloadBtn.onclick = () => {
    const a = document.createElement('a');
    a.href = pdfUrl;
    a.download = `optimized-resume-${Date.now()}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };
  
  // Setup copy LaTeX button
  const copyBtn = document.getElementById('copyLatex');
  copyBtn.onclick = () => {
    navigator.clipboard.writeText(optimizedLatex).then(() => {
      showNotification('LaTeX code copied to clipboard!');
    });
  };
  
  // Show output section
  document.getElementById('outputSection').style.display = 'block';
  document.getElementById('outputSection').scrollIntoView({ behavior: 'smooth' });
}
```

---

## UI/UX Specifications

### Design Requirements

**Color Scheme**:
```css
:root {
  --primary: #4CAF50;
  --primary-hover: #45a049;
  --secondary: #2196F3;
  --danger: #f44336;
  --background: #f5f5f5;
  --surface: #ffffff;
  --text-primary: #333333;
  --text-secondary: #666666;
  --border: #dddddd;
  --success: #4CAF50;
  --warning: #ff9800;
  --error: #f44336;
}
```

**Typography**:
- Font family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif
- Base size: 14px
- Headings: 18px (h2), 16px (h3)
- Small text: 12px

**Spacing**:
- Base unit: 8px
- Section padding: 16px
- Element margin: 8px
- Large gap: 24px

**Component Styles**:

```css
/* Buttons */
.btn {
  padding: 10px 20px;
  border-radius: 6px;
  border: none;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary {
  background: var(--primary);
  color: white;
}

.btn-primary:hover {
  background: var(--primary-hover);
}

.btn-secondary {
  background: var(--secondary);
  color: white;
}

.btn:disabled {
  background: #cccccc;
  cursor: not-allowed;
  opacity: 0.6;
}

/* Input fields */
textarea, input {
  width: 100%;
  padding: 10px;
  border: 1px solid var(--border);
  border-radius: 6px;
  font-family: inherit;
  font-size: 13px;
}

textarea:focus, input:focus {
  outline: none;
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(76, 175, 80, 0.1);
}

/* Skill checkboxes */
.skill-item {
  display: flex;
  align-items: center;
  padding: 12px;
  margin: 8px 0;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.skill-item:hover {
  background: #f9f9f9;
  border-color: var(--primary);
}

.skill-item input[type="checkbox"] {
  width: 20px;
  height: 20px;
  margin-right: 12px;
}

.skill-name {
  flex: 1;
  font-weight: 500;
}

.badge {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
}

.badge-high {
  background: #ffebee;
  color: #c62828;
}

.badge-medium {
  background: #fff3e0;
  color: #ef6c00;
}

.badge-low {
  background: #e8f5e9;
  color: #2e7d32;
}

/* Status messages */
.status {
  padding: 12px 16px;
  border-radius: 6px;
  margin: 12px 0;
  display: flex;
  align-items: center;
  gap: 8px;
  animation: slideIn 0.3s ease;
}

.status-success {
  background: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.status-error {
  background: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.status-info {
  background: #d1ecf1;
  color: #0c5460;
  border: 1px solid #bee5eb;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

### Layout Requirements

**Popup Dimensions**:
- Width: 500px
- Height: Auto (max 600px with scroll)
- Padding: 20px

**Settings Page Dimensions**:
- Width: 600px
- Height: Auto
- Padding: 30px

**Responsive Behavior**:
- All sections should stack vertically
- Buttons should be full-width on narrow screens
- Maintain readability at all sizes

---

## State Management

### Application States

```javascript
const AppState = {
  ONBOARDING: 'onboarding',           // First-time setup
  READY: 'ready',                      // Ready to extract job
  EXTRACTING: 'extracting',            // Scraping job posting
  ANALYZING: 'analyzing',              // Claude analyzing resume
  CONFIRMING: 'confirming',            // User selecting skills
  OPTIMIZING: 'optimizing',            // Claude optimizing
  COMPILING: 'compiling',              // Compiling LaTeX
  COMPLETE: 'complete',                // PDF ready
  ERROR: 'error'                       // Error occurred
};

let currentState = AppState.ONBOARDING;

function setState(newState, data = {}) {
  currentState = newState;
  updateUI(newState, data);
  logStateChange(newState);
}

function updateUI(state, data) {
  // Hide all sections
  hideAllSections();
  
  // Show relevant section based on state
  switch(state) {
    case AppState.ONBOARDING:
      showOnboardingUI();
      break;
    case AppState.READY:
      showMainUI();
      break;
    case AppState.EXTRACTING:
      showLoadingState('Extracting job posting...');
      break;
    case AppState.ANALYZING:
      showLoadingState('Analyzing job requirements...');
      break;
    case AppState.CONFIRMING:
      showSkillConfirmationUI(data.missingSkills);
      break;
    case AppState.OPTIMIZING:
      showLoadingState('Optimizing your resume...');
      break;
    case AppState.COMPILING:
      showLoadingState('Compiling LaTeX to PDF...');
      break;
    case AppState.COMPLETE:
      showResultsUI(data.pdfBlob, data.latexCode);
      break;
    case AppState.ERROR:
      showErrorUI(data.error);
      break;
  }
}
```

---

## Error Handling

### Error Categories and Messages

**API Errors**:
```javascript
const ErrorMessages = {
  JINA_FAILED: 'Could not extract job posting. Please paste it manually.',
  CLAUDE_AUTH: 'Invalid API key. Please check your Claude API key in settings.',
  CLAUDE_RATE_LIMIT: 'Too many requests. Please wait a moment and try again.',
  CLAUDE_NETWORK: 'Network error. Please check your internet connection.',
  LATEX_COMPILE: 'LaTeX compilation failed. You can copy the code and compile manually in Overleaf.',
  NO_RESUME: 'Please add your LaTeX resume in settings first.',
  INVALID_LATEX: 'The generated LaTeX code appears invalid. Please review manually.',
  GENERIC: 'An unexpected error occurred. Please try again.'
};

function handleError(error, context) {
  console.error(`Error in ${context}:`, error);
  
  let userMessage = ErrorMessages.GENERIC;
  
  if (error.message.includes('401') || error.message.includes('authentication')) {
    userMessage = ErrorMessages.CLAUDE_AUTH;
  } else if (error.message.includes('429') || error.message.includes('rate')) {
    userMessage = ErrorMessages.CLAUDE_RATE_LIMIT;
  } else if (error.message.includes('network') || error.message.includes('fetch')) {
    userMessage = ErrorMessages.CLAUDE_NETWORK;
  } else if (context === 'compilation') {
    userMessage = ErrorMessages.LATEX_COMPILE;
  }
  
  setState(AppState.ERROR, { error: userMessage });
  
  // Log to analytics if implemented
  logError(error, context);
}
```

### User-Facing Error UI

```javascript
function showErrorUI(errorMessage) {
  const errorSection = document.getElementById('errorSection');
  errorSection.innerHTML = `
    <div class="error-container">
      <div class="error-icon">⚠️</div>
      <h3>Something went wrong</h3>
      <p>${errorMessage}</p>
      <button onclick="resetToReady()" class="btn btn-primary">
        Try Again
      </button>
      <button onclick="openSettings()" class="btn btn-secondary">
        Check Settings
      </button>
    </div>
  `;
  errorSection.style.display = 'block';
}
```

---

## Testing Requirements

### Manual Testing Checklist

**First-Time Setup**:
- [ ] Extension shows onboarding on first open
- [ ] Can paste and save LaTeX resume
- [ ] Resume persists after closing popup
- [ ] Settings page opens correctly

**Job Extraction**:
- [ ] Works on LinkedIn job postings
- [ ] Works on Indeed job postings
- [ ] Works on Greenhouse job postings
- [ ] Manual paste works as fallback
- [ ] Handles extraction failures gracefully

**Skill Confirmation**:
- [ ] Checkboxes display correctly
- [ ] Can select/deselect skills
- [ ] Optimize button enables after interaction
- [ ] Selected skills are tracked correctly

**Resume Optimization**:
- [ ] Claude API call succeeds with valid key
- [ ] Returns valid LaTeX code
- [ ] Handles API errors appropriately
- [ ] Respects page limit setting

**PDF Compilation**:
- [ ] LaTeX compiles to PDF successfully
- [ ] Handles compilation errors
- [ ] PDF displays in preview
- [ ] Download works correctly

**Settings**:
- [ ] Can update LaTeX resume
- [ ] Can change page limit
- [ ] Can update API key
- [ ] Reset functions work

### Edge Cases to Test

1. **Empty/Invalid Input**:
   - Empty LaTeX resume
   - Invalid LaTeX syntax
   - Empty job posting
   - No API key provided

2. **Network Issues**:
   - Offline mode
   - API timeouts
   - Slow connections

3. **Unusual Job Postings**:
   - Very short job posts (< 100 words)
   - Very long job posts (> 5000 words)
   - Job posts with no specific skills mentioned

4. **LaTeX Compilation**:
   - Resume with custom packages
   - Resume with images
   - Multi-page resumes
   - Special characters in LaTeX

---

## Security & Privacy

### Data Handling

**What is stored**:
- LaTeX resume (local storage only)
- Claude API key (local storage, encrypted)
- User preferences (page limit)

**What is NOT stored**:
- Job posting content (temporary only)
- Generated resumes (temporary only)
- API responses (temporary only)

**Privacy Policy Points**:
1. All data stays on user's machine (Chrome Storage)
2. No data sent to our servers (we don't have any)
3. Data sent only to:
   - Jina AI (job posting URL and content)
   - Claude API (resume + job posting for optimization)
   - LaTeX compiler (LaTeX code only)
4. User can delete all data at any time (settings)
5. No tracking or analytics

### API Key Security

```javascript
// Store API key securely
async function saveApiKey(apiKey) {
  // Basic obfuscation (not true encryption, but better than plain text)
  const obfuscated = btoa(apiKey);
  await chrome.storage.local.set({ claudeApiKey: obfuscated });
}

async function getApiKey() {
  const result = await chrome.storage.local.get(['claudeApiKey']);
  if (!result.claudeApiKey) return null;
  return atob(result.claudeApiKey);
}
```

---

## Performance Requirements

### Response Time Targets

- Job extraction: < 3 seconds
- Initial analysis: < 10 seconds
- Final optimization: < 15 seconds
- LaTeX compilation: < 10 seconds
- **Total end-to-end: < 45 seconds**

### Optimization Strategies

1. **Caching**:
   - Cache LaTeX resume in memory during session
   - Cache job posting after extraction
   
2. **Parallel Processing**:
   - Start showing UI while API calls are in progress
   - Preload settings while user is reading instructions

3. **Loading States**:
   - Show progress indicators for all async operations
   - Provide estimated time remaining where possible

---

## manifest.json Configuration

```json
{
  "manifest_version": 3,
  "name": "LaTeX Resume Optimizer",
  "version": "1.0.0",
  "description": "Automatically optimize your LaTeX resume for any job posting using AI",
  "permissions": [
    "activeTab",
    "storage"
  ],
  "host_permissions": [
    "https://r.jina.ai/*",
    "https://api.anthropic.com/*",
    "https://latexonline.cc/*"
  ],
  "action": {
    "default_popup": "popup.html",
    "default_icon": {
      "16": "icon-16.png",
      "48": "icon-48.png",
      "128": "icon-128.png"
    }
  },
  "background": {
    "service_worker": "background.js"
  },
  "options_page": "settings.html",
  "icons": {
    "16": "icon-16.png",
    "48": "icon-48.png",
    "128": "icon-128.png"
  }
}
```

---

## Implementation Priority Order

### Phase 1: Core Infrastructure (MVP)
1. Create manifest.json and basic file structure
2. Build onboarding flow with LaTeX resume input
3. Create settings page with storage
4. Test data persistence

### Phase 2: Job Extraction
5. Integrate Jina AI for job scraping
6. Add manual paste fallback
7. Display extracted job description
8. Test on multiple job sites

### Phase 3: Claude Integration - Part 1
9. Implement initial analysis API call
10. Parse missing skills from response
11. Handle API errors appropriately
12. Test with various resume/job combinations

### Phase 4: Interactive Confirmation
13. Build checkbox UI for skill confirmation
14. Implement selection state management
15. Connect user selections to next step
16. Test UX flow

### Phase 5: Claude Integration - Part 2
17. Implement final optimization API call
18. Pass user-confirmed skills to Claude
19. Extract and validate LaTeX code from response
20. Test optimization quality

### Phase 6: LaTeX Compilation
21. Integrate LaTeX compilation service
22. Handle compilation errors
23. Test with various LaTeX resume formats
24. Add fallback for manual compilation

### Phase 7: Results Display
25. Build PDF preview interface
26. Implement download functionality
27. Add copy LaTeX code feature
28. Test complete end-to-end flow

### Phase 8: Polish & Testing
29. Add loading states and animations
30. Improve error messages
31. Conduct thorough testing
32. Fix bugs and edge cases

---

## Success Criteria

**MVP is successful when**:
- [ ] User can save LaTeX resume
- [ ] Job posting can be extracted OR manually pasted
- [ ] Claude successfully analyzes and identifies missing skills
- [ ] User can confirm/deny skills via checkboxes
- [ ] Claude generates optimized LaTeX code
- [ ] LaTeX compiles to PDF
- [ ] User can download PDF
- [ ] All core flows work without crashes

**Production-ready when**:
- [ ] All edge cases handled gracefully
- [ ] Error messages are clear and helpful
- [ ] Works on top 5 job sites (LinkedIn, Indeed, Greenhouse, Lever, company sites)
- [ ] Performance meets targets (< 45s end-to-end)
- [ ] Settings persist correctly
- [ ] User can reset/change all settings
- [ ] Code is clean and well-documented

---

## Known Limitations

1. **LaTeX Compilation**:
   - May not work with resumes using custom packages
   - Dependent on external compilation service availability
   - Some complex LaTeX features may not compile

2. **Job Extraction**:
   - Quality varies by website structure
   - Dynamic content may not be captured
   - Some sites may block scraping

3. **AI Optimization**:
   - Quality depends on Claude API availability
   - May require multiple iterations for best results
   - Page limit enforcement is approximate

4. **Browser Compatibility**:
   - Chrome only (Manifest V3)
   - Requires internet connection
   - May not work in incognito mode (storage limitations)

---

## Future Enhancements (Out of Scope for V1)

1. **Multiple Resume Templates**: Store and switch between different base resumes
2. **Optimization History**: Save previous optimizations for comparison
3. **A/B Testing**: Generate multiple versions and compare
4. **Cover Letter Generation**: Create matching cover letters
5. **Batch Processing**: Optimize for multiple jobs at once
6. **Analytics**: Track which optimizations lead to interviews
7. **Integration**: Export directly to LinkedIn, Indeed, etc.
8. **Collaboration**: Share optimizations with friends
9. **AI Model Selection**: Choose between Claude, GPT-4, etc.
10. **Offline Mode**: Queue optimizations for when online

---

## Support & Documentation

### User Documentation Required

1. **README.md**: Overview, installation, basic usage
2. **FAQ.md**: Common questions and troubleshooting
3. **API_SETUP.md**: How to get Claude API key
4. **LATEX_GUIDE.md**: Tips for LaTeX resume formatting

### Developer Documentation Required

1. **CONTRIBUTING.md**: How to contribute
2. **ARCHITECTURE.md**: Code structure explanation
3. **API_DOCS.md**: API integration details
4. **TESTING.md**: Testing guidelines

---

## Deployment Checklist

Before considering the extension "complete":

- [ ] All code is written and tested
- [ ] No console errors in normal operation
- [ ] Error handling covers all known cases
- [ ] User documentation is written
- [ ] Code is commented appropriately
- [ ] Security review completed (API key handling)
- [ ] Privacy policy drafted
- [ ] Icons created in all required sizes
- [ ] Screenshots prepared for documentation
- [ ] Version number set in manifest.json
- [ ] README includes installation instructions
- [ ] Tested on Windows, Mac, and Linux Chrome

---

## Contact & Questions

For questions during implementation, consider:
- How should edge case X be handled?
- What should happen if API Y fails?
- How can we make feature Z more user-friendly?
- Should we add validation for input X?

Prioritize user experience and error prevention over feature completeness.

---

## End of Specification

This document should provide complete guidance for implementing the LaTeX Resume Optimizer Chrome Extension. All technical details, UI requirements, and implementation priorities are specified above.

**Estimated Total Implementation Time**: 20-30 hours for experienced developer
**MVP Implementation Time**: 10-15 hours

Good luck with the build! 🚀
