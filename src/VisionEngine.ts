import { Page } from 'playwright';
import Tesseract from 'tesseract.js';

export interface VisionResult {
  x: number;
  y: number;
  confidence: number;
}

export class VisionEngine {
  constructor(private page: Page) {}

  async find(target: any): Promise<VisionResult | null> {
    if (target.type === 'text' && target.text) {
      const screenshot = await this.page.screenshot();
      const { data } = await Tesseract.recognize(screenshot, 'eng');
      const words = data.words || [];
      const searchText = target.text.toLowerCase();
      for (const word of words) {
        if (word.text.toLowerCase().includes(searchText)) {
          const { x0, y0, x1, y1 } = word.bbox;
          return {
            x: (x0 + x1) / 2,
            y: (y0 + y1) / 2,
            confidence: word.confidence / 100
          };
        }
      }
    }
    return null;
  }
}
