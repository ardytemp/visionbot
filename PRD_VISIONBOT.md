# Product Requirements Document: VisionBot Framework

## 1. Overview
- **Product Name:** VisionBot Framework
- **Elevator Pitch:** A general-purpose, vision-driven browser automation framework that can understand what's on screen and perform actions accordingly, with human-like behavior and plugin extensibility.
- **Problem Statement:** Automating web tasks is brittle due to DOM changes; vision-based automation is more resilient but hard to build from scratch.
- **Solution:** VisionBot provides a modular, configurable bot that uses screenshot + vision techniques (template matching, OCR) to locate and interact with UI elements, with built-in stealth and error recovery.

## 2. Objectives & Success Metrics
- **Primary Goal:** Build a robust, reusable automation framework that can handle any website without needing DOM-level integration.
- **Key Results:**
  - MVP can login to a site, perform a search, and scrape results with >90% success rate.
  - Framework supports at least 3 plugin types out-of-the-box (scraper, uploader, monitor).
  - CPU/RAM usage stays below thresholds (e.g., <80% on typical tasks).
  - Setup time for a new site under 1 hour using config+vision templates.
- **Timeline:** 4 weeks to MVP.

## 3. Target Users & Personas
- **Primary Persona:** Affiliate marketer (Ardi) who needs to auto-scrape products and auto-post to TikTok.
- **Secondary Persona:** Developer/automation engineer building custom bots for clients.
- **Tertiary Persona:** QA tester automating repetitive web UI checks.

## 4. Scope & Features
### In-Scope (MVP)
- Browser automation base (Playwright/Puppeteer)
- Vision engine: template matching + OCR (Tesseract)
- Human-like randomness (mouse moves, delays, scroll)
- Session persistence (cookies/localStorage)
- Config-driven tasks (YAML)
- Basic plugin system (hooks: beforeAction, afterAction)
- Logging + metrics
- Error handling + retry with backoff
- CLI to run tasks

### Out-of-Scope (Future)
- Computer vision with ML (object detection)
- Desktop app automation (outside browser)
- Cloud orchestration (except Docker)
- GUI for building configs
- Advanced analytics dashboard

## 5. User Stories & Requirements
| As a | I want | So that | Priority |
|------|--------|---------|----------|
| Affiliate marketer | Scrape products from Tokped/Shopee automatically | I can quickly find profitable items | Must |
| Developer | Write a plugin for a new site | I can extend VisionBot without forking core | Should |
| User | Provide screenshots to train vision templates | Bot can reliably find buttons/fields | Could |
| User | Run tasks on a schedule | Automation runs daily without manual start | Should |
| User | See detailed logs when bot fails | I can debug and fix quickly | Must |

## 6. Technical Considerations
- **Platform(s):** Linux, Node.js 22+
- **Tech Stack:** TypeScript, Playwright (or Puppeteer), Tesseract.js, sharp for image processing, YAML for config, Winston for logging.
- **Integrations:** TikTok API (future), Tokped/Shopee (no official API, rely on web).
- **Data & Privacy:** Storing credentials securely (env vars, keyring). All data kept local unless user opts-in to cloud sync.

## 7. Design & UX
- **CLI:** `visionbot run --config task.yaml`
- **Config structure:** clear, hierarchical.
- **Plugins:** npm packages with known entry points.
- **Error messages:** actionable, include suggestions.

## 8. Risks & Dependencies
- Anti-bot measures (captcha, fingerprinting) may block automation; mitigation: human-like delays, stealth plugins, solving captcha via service (2Captcha) (out of scope for MVP).
- Browser updates may break selectors; vision helps but not 100%; mitigate by updating templates regularly.
- Legal: scraping may violate ToS; user responsible.

## 9. Milestones & Deliverables
- M1 (Week 1): Core browser controller + screenshotting + human delays.
- M2 (Week 2): Vision engine (template matching + OCR) + element finder.
- M3 (Week 3): Plugin system + config loader + basic scraper plugin.
- M4 (Week 4): Error handling, logging, doc, sample Tokped scraper + TikTok uploader.

## 10. Stakeholders & Contacts
- Product Owner: Ardi
- Engineering: De (AI partner)
- QA: Self (automated tests)
