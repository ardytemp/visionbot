import { Page } from 'playwright';

export interface VisionResult {
  x: number;
  y: number;
  confidence: number;
}

export class VisionEngine {
  constructor(private page: Page) {}

  async find(target: any): Promise<VisionResult | null> {
    // TODO: implement template matching or OCR
    return null;
  }
}
