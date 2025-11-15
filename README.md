# LaTeX Resume Optimizer - Chrome Extension

Agentic AI orchestration tool that automatically optimizes LaTeX resumes for specific job postings using controlled agency patterns.

## 🎥 Demo

**[Watch the 60-second demo on TikTok →](https://www.tiktok.com/t/ZTMTy5px3/)**

See how the extension orchestrates multiple AI services with human-in-the-loop validation.

---

## Overview

This Chrome Extension demonstrates **agentic AI orchestration** - coordinating multiple autonomous AI agents with human oversight to optimize resumes for specific job applications.

The extension implements a **controlled agency** workflow where AI agents analyze and suggest optimizations, but humans confirm all decisions before final output.

### Architecture

**Multi-Stage Agentic Pipeline:**

1. **Agent 1**: Job requirement extraction (Jina AI Reader API)
2. **Agent 2**: Skill gap analysis (Claude API with prompt engineering)
3. **Human Validation**: Interactive confirmation of suggested skills
4. **Agent 3**: Resume optimization (Claude API with approved parameters)
5. **Compilation**: LaTeX to PDF generation (Overleaf integration)

**Technical Implementation:**

- TypeScript for type safety
- Chrome Extension Manifest V3 with service workers
- Retry logic with exponential backoff for rate limit handling
- Secure credential management via Chrome Storage API
- RESTful API integration with proper error boundaries

---

## Features

- **Agentic AI Orchestration**: Coordinates Jina AI, Claude API, and LaTeX compilation services
- **Human-in-the-Loop Validation**: Interactive skill confirmation with priority badges
- **Production Error Handling**: Rate limit detection, retry logic, and graceful degradation
- **Smart State Management**: Async operation coordination across multiple services
- **Privacy-Focused**: All data stored locally, no external servers

---

## Installation

### From Source

1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked"
5. Select the `resume-optimizer-extension` folder (the one containing manifest.json)

See [STRUCTURE.md](STRUCTURE.md) for project organization details.

---

## Setup

### First-Time Setup

1. **Install the Extension**: Follow the installation steps above
2. **Add Your Resume**: On first launch, paste your complete LaTeX resume code
3. **Configure API Key**:
   - Click the Settings button
   - Get your Claude API key from [Anthropic Console](https://console.anthropic.com/)
   - Paste and save your API key

### Getting a Claude API Key

1. Visit [https://console.anthropic.com/](https://console.anthropic.com/)
2. Sign up or log in
3. Navigate to API Keys section
4. Create a new API key
5. Copy the key (it starts with `sk-ant-`)
6. Paste it into the extension settings

---

## Usage

1. **Navigate to a job posting** on any website (LinkedIn, Indeed, company careers page, etc.)
2. **Click the extension icon** in your Chrome toolbar
3. **Extract the job posting**:
   - Click "Extract Job Posting from This Page"
   - Or paste it manually if extraction fails
4. **Analyze requirements**: Click "Analyze Job Requirements"
5. **Confirm your skills**: Review the missing skills and check the ones you have
6. **Optimize**: Click "Optimize Resume with Selected Skills"
7. **Open in Overleaf**: Opens optimized LaTeX code in Overleaf for compilation

---

## How It Works

### Agentic Workflow

This extension demonstrates **controlled agency** - the same pattern enterprise automation platforms like UiPath use for production AI systems.

**Stage 1: Job Extraction**

- Jina AI Reader API extracts clean text from job postings
- Handles various website structures and HTML formats
- Fallback to manual paste if automated extraction fails

**Stage 2: AI Analysis**

- Claude API analyzes job requirements using prompt engineering
- Compares requirements against existing LaTeX resume
- Identifies skill gaps with relevance scoring (high/medium/low priority)

**Stage 3: Human Confirmation**

- Interactive UI displays missing skills with priority badges
- User confirms which skills they actually possess
- Rejected skills are explicitly excluded from optimization

**Stage 4: Resume Optimization**

- Claude API generates optimized LaTeX code
- Uses only user-confirmed skills
- Maintains resume structure while improving relevance
- Respects page limits (1, 2, or 3 pages)

**Stage 5: Compilation**

- Redirects to Overleaf with optimized LaTeX code
- User can review, edit, and compile to PDF

### Technical Challenges Solved

- **Multi-service orchestration**: Coordinating 3 async AI services with different response formats
- **Rate limit handling**: Exponential backoff retry logic for Claude API 429 errors
- **Error recovery**: Graceful degradation and user feedback at each failure point
- **Security**: API key obfuscation and secure local storage

---

## Settings

Access settings by clicking the "Settings" button in the extension popup or right-click the extension icon → Options.

### Available Settings

- **Resume Management**: Update your base LaTeX resume
- **Target Resume Length**: Choose 1, 2, or 3 pages
- **API Configuration**: Update your Claude API key
- **Danger Zone**: Clear resume or reset all settings

---

## Privacy & Security

- ✅ All data stored locally on your machine (Chrome Storage API)
- ✅ API key stored with basic obfuscation
- ✅ No tracking or analytics
- ✅ Data only sent to:
  - Jina AI (job posting URL for extraction)
  - Claude API (resume + job posting for analysis/optimization)
  - Overleaf (LaTeX code for compilation)

---

## Requirements

- Chrome browser (Manifest V3)
- Internet connection
- Claude API key (paid service from Anthropic)

---

## Troubleshooting

### Job extraction fails

- Try using the manual paste option
- Some websites block scraping - copy/paste works for all sites

### API rate limits

- Extension includes automatic retry with countdown
- Wait 30 seconds and click "Try Again"
- Check your Anthropic API usage limits

### LaTeX compilation fails

- Extension redirects to Overleaf for compilation
- Review the LaTeX code in Overleaf editor
- Some complex LaTeX packages may need manual adjustment

### API key invalid

- Ensure your API key starts with `sk-ant-`
- Check that you have credits in your Anthropic account
- Test your API key using the "Test API Key" button in settings

---

## Development

### Tech Stack

- **Frontend**: Vanilla JavaScript (ES6+), HTML5, CSS3
- **Extension Platform**: Chrome Extension Manifest V3
- **APIs**:
  - Claude API (Anthropic) for AI reasoning
  - Jina AI Reader API for web scraping
  - Overleaf for LaTeX compilation
- **Storage**: Chrome Storage API
- **Architecture**: Event-driven state machine with async orchestration

### Key Files

- `src/popup/popup.js` - Main state machine and orchestration logic
- `src/popup/popup.html` - User interface components
- `src/settings/settings.js` - Settings management and API key storage
- `src/background/background.js` - Service worker for extension lifecycle
- `manifest.json` - Extension configuration and permissions

---

## What I Learned

Building this extension taught me about:

- **Agentic orchestration**: How to coordinate multiple AI services with human oversight
- **Controlled agency**: Balancing autonomous AI with human decision-making
- **Production error handling**: Retry logic, rate limiting, and graceful degradation
- **State management**: Managing complex async workflows across API boundaries
- **Chrome Extension architecture**: Manifest V3, service workers, and content security
- **API integration**: RESTful patterns, authentication, and response validation

This pattern of **human-in-the-loop AI orchestration** is similar to what enterprise automation platforms use for production systems - autonomous agents with human oversight for critical decisions.

---

## Future Enhancements

- [ ] Multiple resume templates support
- [ ] Optimization history and version comparison
- [ ] Cover letter generation
- [ ] Batch processing for multiple job applications
- [ ] Additional AI model options (GPT-4, etc.)
- [ ] Visual workflow diagram showing orchestration state
- [ ] Export optimization analytics

---

## Known Limitations

- Only works in Chrome (Manifest V3)
- Requires internet connection
- Claude API requires paid account with credits
- Job extraction quality varies by website structure
- LaTeX compilation handled externally via Overleaf

---

## Contributing

This is a personal project demonstrating agentic AI patterns. Feel free to fork and experiment!

If you find bugs or have suggestions, please open an issue.

---

## License

MIT License - feel free to use this code for learning and experimentation.

---

## Contact

Built by Kobe Cortez

- **GitHub**: [github.com/kbcrtz](https://github.com/kbcrtz)
- **LinkedIn**: [linkedin.com/in/kbcrtz](https://linkedin.com/in/kbcrtz)
- **TikTok**: [@kbcrtz](https://www.tiktok.com/@kbcrtz) - where I document builds and share dev insights
- **Website**: [kobecortez.com](https://kobecortez.com)

---

## Acknowledgments

Built using:

- [Claude API](https://www.anthropic.com/) by Anthropic
- [Jina AI Reader](https://jina.ai/) for web scraping
- [Overleaf](https://www.overleaf.com/) for LaTeX compilation

Inspired by enterprise agentic automation platforms and the need for better job application tools.
