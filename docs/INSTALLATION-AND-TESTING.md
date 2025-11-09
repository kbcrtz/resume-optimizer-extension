# Installation and Testing Guide

## Installation Steps

### 1. Load the Extension in Chrome

1. Open Google Chrome
2. Navigate to `chrome://extensions/`
3. Enable **Developer mode** (toggle in top-right corner)
4. Click **Load unpacked**
5. Select the `resume-optimizer-extension` directory
6. The extension should now appear in your extensions list

### 2. Verify Installation

- You should see "LaTeX Resume Optimizer" in your extensions list
- The extension icon should appear in your Chrome toolbar (may be in the extensions menu)
- Click the icon - you should see the onboarding screen

## Phase 1 Testing: Core Infrastructure & Data Persistence

### Test 1: First-Time Onboarding

1. Click the extension icon
2. **Expected**: Onboarding screen appears with textarea for LaTeX resume
3. Paste sample LaTeX code (see below)
4. Click "Save Resume & Continue"
5. **Expected**: Success message appears, then switches to main UI

**Sample LaTeX Resume for Testing:**
```latex
\documentclass{article}
\begin{document}

\section*{John Doe}
Email: john@example.com

\section*{Experience}
Software Engineer at Tech Company (2020-2023)
- Developed web applications using JavaScript
- Worked with React and Node.js

\section*{Skills}
JavaScript, React, Node.js, HTML, CSS

\end{document}
```

### Test 2: Data Persistence - Resume

1. After saving resume in onboarding, close the popup
2. Click the extension icon again
3. **Expected**: Main UI appears (not onboarding screen)
4. Open Settings (click Settings button)
5. **Expected**: Your resume appears in the textarea
6. Close and reopen the extension
7. **Expected**: Still shows main UI, resume still in settings

### Test 3: Settings Page Access

1. Click the extension icon
2. Click "Settings" button
3. **Expected**: Settings page opens in a new tab
4. **Alternative**: Right-click extension icon → Options
5. **Expected**: Same settings page opens

### Test 4: Settings - Page Limit Preference

1. Open Settings page
2. Change "Target Resume Length" dropdown to "2 pages"
3. **Expected**: Success message appears
4. Refresh the settings page
5. **Expected**: Dropdown still shows "2 pages"

### Test 5: Settings - API Key Storage

1. Open Settings page
2. Note the API key status: "No API key configured"
3. Enter a test API key (format: `sk-ant-test123`)
4. Click "Save API Key"
5. **Expected**: Success message, status changes to "API key configured"
6. **Expected**: Input field clears (for security)
7. Refresh the settings page
8. **Expected**: Status still shows "API key configured"

### Test 6: Settings - Resume Update

1. Open Settings page
2. Modify the resume text in the textarea
3. Click "Update Resume"
4. **Expected**: Success message appears
5. Close and reopen settings
6. **Expected**: Updated resume text is displayed

### Test 7: Settings - Character Counts

1. Open Settings page
2. Type in the resume textarea
3. **Expected**: Character count updates in real-time
4. Clear the textarea
5. **Expected**: Shows "0 characters"

### Test 8: Settings - Clear Resume

1. Open Settings page
2. Click "Clear Resume" button
3. **Expected**: Confirmation dialog appears
4. Click Cancel
5. **Expected**: Resume is not cleared
6. Click "Clear Resume" again
7. Click OK in confirmation
8. **Expected**: Resume textarea is empty, success message shown

### Test 9: Settings - Reset All Settings

1. Add a resume and API key if not already present
2. Set page limit to 2
3. Click "Reset All Settings"
4. **Expected**: Confirmation dialog with stern warning
5. Click OK
6. **Expected**: All fields cleared, page limit back to 1, API key status shows "No API key configured"

### Test 10: Storage Verification in Chrome DevTools

1. Open Chrome DevTools (F12)
2. Go to Application tab → Storage → Local Storage → Extension
3. After saving resume: **Expected**: See `latexResume` key with your resume text
4. After saving API key: **Expected**: See `claudeApiKey` key with obfuscated value
5. After setting page limit: **Expected**: See `pageLimit` key with number value
6. After onboarding: **Expected**: See `isOnboarded: true`

## Expected File Structure

After installation, verify these files exist:

```
resume-optimizer-extension/
├── manifest.json
├── popup.html
├── popup.js
├── popup.css
├── settings.html
├── settings.js
├── settings.css
├── background.js
├── icon-16.png
├── icon-48.png
├── icon-128.png
├── README.md
├── ICONS-NEEDED.md
└── INSTALLATION-AND-TESTING.md
```

## Common Issues and Solutions

### Extension doesn't load
- **Issue**: Error message when loading
- **Solution**: Check console for errors, verify all files are present

### Onboarding doesn't save
- **Issue**: Clicking "Save Resume & Continue" does nothing
- **Solution**: Check browser console for errors, ensure storage permissions are granted

### Settings page doesn't open
- **Issue**: Clicking Settings button does nothing
- **Solution**: Check if popup blockers are enabled, try right-click → Options

### Data doesn't persist
- **Issue**: Data lost after closing popup
- **Solution**: Check Chrome storage in DevTools, verify chrome.storage API is working

## Phase 1 Success Criteria

✅ All tests above pass successfully:
- [ ] Onboarding flow works
- [ ] Resume can be saved and persists
- [ ] Settings page accessible
- [ ] Page limit preference saves
- [ ] API key can be saved and persists
- [ ] Resume can be updated
- [ ] Character counts update
- [ ] Clear resume works
- [ ] Reset all settings works
- [ ] Data visible in Chrome storage

## Next Steps

Once all Phase 1 tests pass:
- Phase 2: Job Extraction (Jina AI integration)
- Phase 3: Claude Integration - Analysis
- Phase 4: Interactive Skill Confirmation
- Phase 5: Claude Integration - Optimization
- Phase 6: LaTeX Compilation
- Phase 7: Results Display
- Phase 8: Polish & Testing

## Notes

- The extension is not yet functional for optimization - Phase 1 only sets up infrastructure
- APIs (Jina, Claude, LaTeX compiler) are not yet tested in Phase 1
- Job extraction and optimization features will be tested in later phases
