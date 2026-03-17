# VisionBot Framework

General-purpose vision-driven browser automation framework.

## Features
- Vision-based element finding (template matching, OCR)
- Human-like interactions (mouse, delays)
- Session persistence and stealth
- Plugin system
- Config-driven tasks (YAML)
- Logging and metrics

## Install
npm install

## Build
npm run build

## Run
npx visionbot run --config example/tokped-scrape.yaml

## Development
npm run dev -- --config example/tokped-scrape.yaml

## Notes
- Configure credentials via environment variables.
- For production, use headless: false for stealth.
- Add templates in templates/ folder.
