# Changelog

## [1.0.1] - 2024-11-08

### Fixed
- Added `anthropic-dangerous-direct-browser-access` header to all Claude API calls
  - Required by Anthropic for browser-based API requests
  - Fixes CORS error when analyzing job postings
  - Applied to both analysis and optimization API calls
  - Applied to test API key functionality

- Updated PDF compilation to use POST method instead of GET
  - More reliable for large LaTeX documents
  - Avoids URL length limitations
  - Added validation to check PDF was actually generated

### Security Note
The header name includes "dangerous" because exposing API keys in browser code is not ideal for production apps. However, for a personal Chrome extension where:
- You control your own API key
- It's stored locally
- Only you use the extension

This is an acceptable trade-off for convenience.

## [1.0.0] - 2024-11-08

### Added
- Initial release
- Complete 8-phase implementation
- Job extraction with Jina AI
- Claude API integration for resume optimization
- LaTeX compilation to PDF
- Interactive skill confirmation UI
- Settings page with API key management
- Organized project structure
