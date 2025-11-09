# LaTeX Resume Optimizer - Chrome Extension

Automatically optimize your LaTeX resume for specific job postings using AI analysis.

## Features

- **AI-Powered Analysis**: Uses Claude AI to analyze job postings and identify missing skills
- **Interactive Skill Confirmation**: Review and confirm which skills you actually have
- **Smart Optimization**: Automatically tailors your resume to match job requirements
- **PDF Redirection**: Instantly redirects you to Overleaf for your optimized LaTeX resume to be compiled to PDF
- **Privacy-Focused**: All data stored locally, no external servers

## Installation

### From Source

1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked"
5. Select the `resume-optimizer-extension` folder (the one containing manifest.json)

See [STRUCTURE.md](STRUCTURE.md) for project organization details.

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

## Usage

1. **Navigate to a job posting** on any website (LinkedIn, Indeed, company careers page, etc.)
2. **Click the extension icon** in your Chrome toolbar
3. **Extract the job posting**:
   - Click "Extract Job Posting from This Page"
   - Or paste it manually if extraction fails
4. **Analyze requirements**: Click "Analyze Job Requirements"
5. **Confirm your skills**: Review the missing skills and check the ones you have
6. **Optimize**: Click "Optimize Resume with Selected Skills"
7. **Download**: Preview your optimized PDF and download it

## Settings

Access settings by clicking the "Settings" button in the extension popup or right-click the extension icon → Options.

### Available Settings

- **Resume Management**: Update your base LaTeX resume
- **Target Resume Length**: Choose 1, 2, or 3 pages
- **API Configuration**: Update your Claude API key
- **Danger Zone**: Clear resume or reset all settings

## How It Works

1. **Job Extraction**: Uses Jina AI Reader to extract clean text from job postings
2. **Analysis**: Claude AI compares your resume against the job requirements
3. **Skill Detection**: AI identifies skills mentioned in the job that aren't in your resume
4. **Confirmation**: You select which missing skills you actually have
5. **Optimization**: Claude generates an optimized version of your LaTeX resume
6. --**Compilation**: Open in Overleaf to preview and download

## Privacy & Security

- ✅ All data stored locally on your machine (Chrome Storage API)
- ✅ API key stored with basic obfuscation
- ✅ No tracking or analytics
- ✅ Data only sent to:
  - Jina AI (job posting URL)
  - Claude API (resume + job posting for optimization)
  - LaTeX compiler (LaTeX code only)

## Requirements

- Chrome browser (Manifest V3)
- Internet connection
- Claude API key (paid service)

## Troubleshooting

### Job extraction fails

- Try using the manual paste option
- Some websites block scraping - copy/paste works for all sites

### LaTeX compilation fails

- Copy the LaTeX code and compile manually in [Overleaf](https://www.overleaf.com/)
- Some complex LaTeX packages may not be supported by the online compiler

### API key invalid

- Ensure your API key starts with `sk-ant-`
- Check that you have credits in your Anthropic account
- Test your API key using the "Test API Key" button in settings

## Known Limitations

- Only works in Chrome (Manifest V3)
- Requires internet connection
- LaTeX compilation may fail for resumes with custom packages
- Job extraction quality varies by website structure

## Development

This extension is built with:

- Vanilla JavaScript (ES6+)
- Chrome Extension Manifest V3
- Claude API (Anthropic)
- Jina AI Reader API
- LaTeX Online Compiler

## Future Enhancements

- Multiple resume templates
- Optimization history
- Cover letter generation
- Batch processing
- More AI model options

## Support

For issues, questions, or feature requests, please check:

- The troubleshooting section above
- Your API key and credits
- Browser console for error messages
