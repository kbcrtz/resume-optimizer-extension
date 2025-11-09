# Complete End-to-End Testing Guide

## Prerequisites
1. Chrome browser
2. Claude API key from https://console.anthropic.com/
3. Sample LaTeX resume
4. Navigate to a real job posting (LinkedIn, Indeed, etc.)

## Full Workflow Test

### Step 1: Installation
1. Load extension: chrome://extensions/ → Load unpacked
2. Click extension icon
3. ✅ See onboarding screen

### Step 2: Onboarding
1. Paste sample LaTeX resume:
```latex
\documentclass{article}
\begin{document}
\section*{Jane Developer}
Software Engineer | jane@example.com

\section*{Experience}
Senior Developer at TechCorp (2020-2023)
- Built web apps with React and TypeScript
- Deployed on AWS

\section*{Skills}
JavaScript, React, TypeScript, Node.js, Git
\end{document}
```
2. Click "Save Resume & Continue"
3. ✅ Success message → Main UI

### Step 3: Settings - Add API Key
1. Click Settings button
2. Get API key from Anthropic Console
3. Paste API key (starts with sk-ant-)
4. Click "Save API Key"
5. Optional: Click "Test API Key"
6. ✅ Key saved successfully

### Step 4: Extract Job Posting
1. Navigate to job posting (e.g., LinkedIn Software Engineer job)
2. Click extension icon
3. Click "Extract Job Posting from This Page"
4. Wait 3-5 seconds
5. ✅ Job description appears
6. **If fails:** Use manual paste option

### Step 5: Analyze Requirements
1. Click "Analyze Job Requirements"
2. Wait 5-10 seconds (Claude API call)
3. ✅ Skill checkboxes appear showing missing skills

### Step 6: Confirm Skills
1. Review missing skills (e.g., Docker, Kubernetes, Python)
2. Check boxes for skills you have
3. Leave unchecked skills you don't have
4. Click "Optimize Resume with Selected Skills"
5. ✅ Button enables after checking boxes

### Step 7: View Results
1. Wait 10-20 seconds (optimization + compilation)
2. ✅ PDF preview appears
3. ✅ LaTeX code shown in textarea
4. Click "Download PDF"
5. ✅ PDF downloads
6. Click "Copy LaTeX Code"
7. ✅ Code copied to clipboard

### Step 8: Verify Quality
1. Open downloaded PDF
2. Check selected skills are added
3. Verify rejected skills are NOT added
4. Check relevance to job posting

## Quick Test Checklist

- [ ] Onboarding saves resume
- [ ] Settings persist
- [ ] API key saves
- [ ] Job extraction works
- [ ] Manual paste works
- [ ] Claude analysis identifies skills
- [ ] Checkboxes display correctly
- [ ] Optimization completes
- [ ] PDF compiles and previews
- [ ] Download works
- [ ] Copy LaTeX works
- [ ] Start Over resets UI

## Common Issues

**Extraction fails:**
- Use manual paste
- Some sites block scraping

**API errors:**
- Check API key in settings
- Verify Anthropic account has credits
- Check browser console for details

**Compilation fails:**
- Copy LaTeX code
- Compile manually in Overleaf
- Custom packages may not work

**No skills found:**
- Your resume may already be perfect!
- Try a very different job posting

## Success! 🎉
If all steps work, the extension is fully functional!
