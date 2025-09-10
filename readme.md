# GEO Checker Chrome Extension

A Chrome extension that analyzes web pages for Generative Engine Optimization (GEO) - how well content is structured for AI search engines and generative AI platforms to understand and cite.

## Features

- **GEO Score**: Overall optimization score based on multiple factors
- **Detailed Analysis**: Checks 10+ optimization factors including:
  - Structured data presence
  - Clear heading hierarchy  
  - Answer-format content
  - FAQ/Q&A sections
  - Citation-ready content with sources
  - Topic authority and focus
  - Scannable content structure
  - Contact/about information
  - Publication recency

## Installation

1. **Create Extension Folder**
   ```bash
   mkdir geo-checker-extension
   cd geo-checker-extension
   ```

2. **Add Files**
   - Copy `manifest.json`, `popup.html`, `popup.js`, and `content.js` to the folder
   - Create an `icons/` folder and add icon files (16x16, 48x48, 128x128 PNG images)

3. **Load Extension in Chrome**
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" (top right toggle)
   - Click "Load unpacked"
   - Select your `geo-checker-extension` folder

## Usage

1. Navigate to any webpage you want to analyze
2. Click the GEO Checker extension icon in your toolbar
3. Click "Analyze Current Page"
4. Review your GEO score and specific recommendations

## What Gets Analyzed

### High Priority Factors
- **Structured Data**: JSON-LD, Schema.org markup
- **Heading Structure**: Proper H1/H2 hierarchy
- **Answer Format**: Content structured to answer questions
- **Topic Authority**: Clear focus on specific topics

### Medium Priority Factors
- **Meta Description**: Well-crafted descriptions (120-160 chars)
- **FAQ Sections**: Q&A format content
- **Citation-Ready**: Statistics, sources, references
- **Scannable Content**: Lists, bold text, short paragraphs

### Low Priority Factors
- **Contact Info**: Author/organization information
- **Publication Date**: Content freshness

## Customization

You can modify the analysis criteria by editing the `analyzePageContent()` function in `popup.js`. Each check has:
- `name`: Display name
- `priority`: 'high', 'medium', or 'low' (affects scoring weight)
- `status`: 'pass', 'warning', or 'fail'

## Why GEO Matters

As AI search engines (ChatGPT, Claude, Perplexity, etc.) become more prominent, optimizing content for AI understanding is crucial:

- **Structured Data**: Helps AI understand content context
- **Clear Hierarchy**: Makes content easier to parse and summarize  
- **Answer Format**: Aligns with how users ask AI questions
- **Citations**: Builds trust and authority for AI recommendations
- **Scannability**: Allows AI to quickly extract key information

## Development

To extend the extension:
- Modify `popup.js` to add new analysis criteria
- Update `popup.html` for UI changes
- Use `content.js` for more advanced page interaction
- Add new permissions to `manifest.json` as needed

## Icons

You'll need to create three icon files:
- `icons/icon16.png` (16x16 pixels)
- `icons/icon48.png` (48x48 pixels)  
- `icons/icon128.png` (128x128 pixels)

Use a simple, recognizable design - perhaps a robot or AI symbol combined with a checkmark or graph.
