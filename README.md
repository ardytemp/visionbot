# VisionBot Framework

Vision-driven browser automation using OCR and template matching for resilient, DOM-agnostic interaction.

## Features

- **Vision-based element finding**: Locate UI elements by text (OCR) or image (template matching)
- **Human-like behavior**: Randomized delays, smooth mouse movements, natural typing rhythm
- **Session persistence**: Cookies & localStorage saved between runs (stealth mode)
- **Config-driven**: YAML workflow with interpolation and state passing
- **Plugin system**: Extend with custom actions, receive enriched context (page, vision, executor, state)
- **Retry & backoff**: Automatic retry on transient failures
- **Logging**: JSON logs to console and file
- **Type-safe**: TypeScript core with Zod validation

## Tech Stack

- Node.js 22+
- TypeScript
- Playwright (browser automation)
- Tesseract.js (OCR)
- Sharp (image processing)
- Winston (logging)
- Commander (CLI)
- Zod (config validation)

## Install

```bash
cd visionbot
npm install
npm run build
```

## Quick Start

1. Create a config file (or use example):

```yaml
name: Demo
browser:
  headless: false
  stealth: true
steps:
  - action: goto
    url: https://example.com
  - action: clickText
    text: "More information..."
  - action: wait
    ms: 2000
```

2. Run:

```bash
npx visionbot run --config path/to/config.yaml
```

Or after install globally:

```bash
visionbot run --config mytask.yaml
```

## Built-in Actions

| Action | Parameters | Description |
|--------|------------|-------------|
| `goto` | `url` (string) | Navigate to a URL |
| `clickText` | `text` (string) | Find text via OCR and click its center |
| `clickImage` | `template` (path) | Find image template and click its center |
| `type` | `text` (string) | Type text (with human-like delays) |
| `scroll` | `deltaY` (number, optional) | Scroll vertically; default 500 |
| `wait` | `ms` (number, optional) | Wait milliseconds; default 1000 |
| `plugin` | `name`, `actionName`, `params`, `store` (optional) | Execute a plugin action and optionally store result |

Interpolation: Use `${state.key}` to insert state values saved by previous steps (via `store`).

## Vision Notes

- **OCR**: Searches visible text on screen. Accuracy depends on font size and contrast. Use clear, high-contrast text for best results.
- **Template matching**: Provide PNG/JPG images (preferably PNG with transparency). Templates should match target size and appearance. Matching threshold is 85% pixel similarity.
- Templates should be placed in `templates/` folder and referenced relative to project root.

## Plugins

Plugins are Node modules exporting an `actions` object. They receive `(params, context)` where `context` includes:

- `page`: Playwright Page
- `state`: StateManager
- `vision`: VisionEngine
- `executor`: ActionExecutor

### Example Plugin

```typescript
export const actions = {
  async scrapeProducts({ limit = 10 }: { limit?: number }, context: any) {
    const { page } = context;
    // use context.page, context.vision, context.executor if needed
    const items = await page.$$eval('.item', nodes => /* ... */);
    return { items };
  }
};
```

Place plugins in `src/plugins/` (for built-in) or install as npm packages and list name in config `plugins:` array.

## Session Persistence

When `stealth: true` (default), browser storage (cookies, localStorage) is saved to `.visionbot-sessions/<session>.json` after each run and restored on next launch. Use `--session <name>` to separate sessions.

## Retry & Backoff

All steps are automatically retried up to 3 times with exponential backoff on failure. Override by `maxRetries` in code (future config option).

## Logging

Logs are written to `logs/visionbot.log` (JSON) and printed to console. Adjust logger level in `src/Logger.ts`.

## Project Structure

```
visionbot/
├── src/
│   ├── plugins/         # Built-in plugins
│   ├── BrowserController.ts
│   ├── VisionEngine.ts
│   ├── ActionExecutor.ts
│   ├── TaskScheduler.ts
│   ├── ConfigLoader.ts
│   ├── Logger.ts
│   ├── StateManager.ts
│   ├── VisionBot.ts
│   └── cli.ts
├── example/
├── tests/
├── dist/
├── logs/
├── .visionbot-sessions/
├── templates/            # Your image templates
├── package.json
└── tsconfig.json
```

## Development

```bash
npm run dev -- --config example/scrape-tokped.yaml
```

Runs directly with ts-node.

## Writing Tests

```bash
npm test
```

Tests are in `tests/` using Jest.

## Sample Configs

### Tokped → TikTok Pipeline (OCR-based login)

See `example/scrape-tokped.yaml`. Demonstrates:

- Navigating to Tokped login
- Using `clickText` to focus username/password fields
- Typing credentials (from env vars)
- Searching for products
- Scraping product list
- Generating TikTok draft posts (JSON + markdown)

Set environment variables:

```bash
export TOKPED_USER="your_username"
export TOKPED_PASS="your_password"
```

Run:

```bash
npx visionbot run --config example/scrape-tokped.yaml
```

Output goes to `tiktok_output/`.

## Limitations & Future Work

- **Template matching** is pixel-perfect; small UI changes break it. Consider adding feature descriptors (ORB) in future.
- **OCR** only supports English; can add multi-language by configuring Tesseract.
- **Stealth** helps but advanced anti-bot (captcha, fingerprinting) may still block; consider captcha-solving services.
- **No distributed orchestration** yet; local only.

## Contributing

Add plugins! If you build a useful one, consider sharing via npm with keyword `visionbot-plugin`.

## License

MIT

## First-time Setup

After `npm install`, install Playwright browsers:

```bash
npx playwright install chromium
```

(Or install all browsers: `npx playwright install`)

## Environment Variables

Some examples need credentials. Set these in your shell:

- `TOKPED_USER` - Tokopedia username/email
- `TOKPED_PASS` - Tokopedia password

For TikTok upload integration (future), you may need TikTok API keys.

