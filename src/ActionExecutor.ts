import { Page } from 'playwright';

export class ActionExecutor {
  private async humanDelay() {
    await new Promise(resolve => setTimeout(resolve, 100 + Math.random() * 300));
  }

  async smoothMove(page: Page, toX: number, toY: number) {
    const steps = 10;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const ease = 1 - Math.pow(1 - t, 3);
      const x = toX * ease; // simplified: start from 0, or track last position
      const y = toY * ease;
      await page.mouse.move(x, y);
      await new Promise(resolve => setTimeout(resolve, 20 + Math.random() * 30));
    }
  }

  async click(x: number, y: number, page: Page) {
    await this.humanDelay();
    await page.mouse.move(x, y);
    await page.mouse.click(x, y);
    await this.humanDelay();
  }

  async type(text: string, page: Page) {
    for (const char of text) {
      await this.humanDelay();
      await page.keyboard.type(char);
    }
    await this.humanDelay();
  }

  async scroll(deltaY: number, page: Page) {
    await this.humanDelay();
    await page.mouse.wheel(0, deltaY);
    await this.humanDelay();
  }
}
