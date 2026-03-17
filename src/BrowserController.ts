import { chromium, Browser, BrowserContext } from 'playwright';
import { Logger } from './Logger';

export class BrowserController {
  private browser: Browser | null = null;
  private context: BrowserContext | null = null;
  constructor(private config: any) {}
  async launch() {
    this.browser = await chromium.launch({
      headless: this.config.headless ?? false,
      args: ['--disable-blink-features=AutomationControlled']
    });
    this.context = await this.browser.newContext({
      viewport: { width: 1280, height: 720 },
      userAgent: this.config.userAgent ?? 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    });
    if (this.config.stealth) {
      await this.applyStealth();
    }
  }
  async applyStealth() {
    if (this.context) {
      await this.context.addInitScript(() => {
        Object.defineProperty(navigator, 'webdriver', { get: () => false });
      });
    }
  }
  getPage() {
    if (!this.context) throw new Error('Browser context not initialized');
    return this.context.newPage();
  }
  async close() {
    if (this.context) await this.context.close();
    if (this.browser) await this.browser.close();
  }
}
