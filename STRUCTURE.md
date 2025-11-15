# Project Structure

```
resume-optimizer-extension/
├── manifest.json                    # Extension configuration
├── README.md                        # Main documentation
│
├── src/                            # Source code
│   ├── popup/                      # Main popup interface
│   │   ├── popup.html
│   │   ├── popup.js
│   │   └── popup.css
│   ├── settings/                   # Settings page
│   │   ├── settings.html
│   │   ├── settings.js
│   │   └── settings.css
│   └── background/                 # Background service worker
│       └── background.js
│
├── assets/                         # Static assets
│   └── icons/                      # Extension icons
│       ├── icon-16.png
│       ├── icon-48.png
│       └── icon-128.png
│
└── scripts/                        # Utility scripts
    ├── create_icons.py
    └── create_basic_icons.py
```

## Installation

Load the entire `resume-optimizer-extension/` folder in Chrome:

1. chrome://extensions/
2. Enable Developer mode
3. Click "Load unpacked"
4. Select this folder

All paths are correctly configured in manifest.json.
