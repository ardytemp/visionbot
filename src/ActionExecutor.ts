import { Page } from 'playwright';

export class ActionExecutor {
  constructor(private page: Page) {}

  async click(x: number, y: number) {
    await this.page.mouse.click(x, y);
  }

  async type(text: string) {
    await this.page.keyboard.type(text);
  }

  async scroll(deltaY: number) {
    await this.page.mouse.wheel(0, deltaY);
  }
}
