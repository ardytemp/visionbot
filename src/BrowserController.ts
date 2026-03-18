import { chromium, Browser, BrowserContext } from 'playwright';
import { Logger } from './Logger';
import * as fs from 'fs';
import * as path from 'path';

export class BrowserController {
  private browser: Browser | null = null;
  private context: BrowserContext | null = null;
  private sessionPath: string;
  
  constructor(private config: any, sessionName = 'default') {
    this.sessionPath = path.join(process.cwd(), '.visionbot-sessions', `${sessionName}.json`);
  }

  async launch() {
    this.browser = await chromium.launch({
      headless: this.config.headless ?? false,
      args: ['--disable-blink-features=AutomationControlled']
    });
    
    const contextOptions = {
      viewport: { width: 1280, height: 720 },
      userAgent: this.config.userAgent ?? 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    };

    // Try to restore session
    if (this.config.stealth !== false) {
      try {
        if (fs.existsSync(this.sessionPath)) {
          const storage = JSON.parse(fs.readFileSync(this.sessionPath, 'utf8'));
          this.context = await this.browser.newContext({
            ...contextOptions,
            storageState: storage
          });
          console.log('[Browser] Session restored');
        } else {
          this.context = await this.browser.newContext(contextOptions);
        }
      } catch (e) {
        this.context = await this.browser.newContext(contextOptions);
      }
    } else {
      this.context = await this.browser.newContext(contextOptions);
    }

    if (this.config.stealth) {
      await this.applyStealth();
    }
  }

  async applyStealth() {
    if (this.context) {
      await this.context.addInitScript(() => {
        Object.defineProperty(navigator, 'webdriver', { get: () => false });
        // Additional stealth scripts could go here
      });
    }
  }

  getPage() {
    if (!this.context) throw new Error('Browser context not initialized');
    return this.context.newPage();
  }

  async saveSession() {
    if (!this.context) return;
    try {
      const storage = await this.context.storageState();
      const dir = path.dirname(this.sessionPath);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(this.sessionPath, JSON.stringify(storage, null, 2));
      console.log('[Browser] Session saved');
    } catch (err) {
      console.error('[Browser] Failed to save session:', err);
    }
  }

  async close() {
    if (this.context) {
      await this.saveSession();
      await this.context.close();
    }
    if (this.browser) await this.browser.close();
  }
}
