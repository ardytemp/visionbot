import { Page } from 'playwright';
import Tesseract from 'tesseract.js';
import sharp from 'sharp';

export interface VisionResult {
  x: number;
  y: number;
  confidence: number;
}

export class VisionEngine {
  constructor(private page: Page) {}

  async find(target: any): Promise<VisionResult | null> {
    // OCR text search
    if (target.type === 'text' && target.text) {
      const screenshot = await this.page.screenshot();
      const { data } = await Tesseract.recognize(screenshot, 'eng');
      const words = data.words || [];
      const searchText = target.text.toLowerCase().trim();
      const tokens = searchText.split(/\s+/);

      // Single-token fast path
      if (tokens.length === 1) {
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
      } else {
        // Multi-token: find consecutive words matching all tokens in order
        for (let i = 0; i <= words.length - tokens.length; i++) {
          let matched = true;
          for (let j = 0; j < tokens.length; j++) {
            if (!words[i + j].text.toLowerCase().includes(tokens[j])) {
              matched = false;
              break;
            }
          }
          if (matched) {
            // Union of bounding boxes
            let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
            let totalConf = 0;
            for (let j = 0; j < tokens.length; j++) {
              const w = words[i + j].bbox;
              minX = Math.min(minX, w.x0);
              minY = Math.min(minY, w.y0);
              maxX = Math.max(maxX, w.x1);
              maxY = Math.max(maxY, w.y1);
              totalConf += words[i + j].confidence;
            }
            return {
              x: (minX + maxX) / 2,
              y: (minY + maxY) / 2,
              confidence: (totalConf / tokens.length) / 100
            };
          }
        }
      }
    }
    
    // Template image matching
    if (target.type === 'image' && target.template) {
      const templatePath = target.template;
      try {
        const screenshotBuffer = await this.page.screenshot();
        const [templateMetadata, screenshotMetadata] = await Promise.all([
          sharp(templatePath).metadata(),
          sharp(screenshotBuffer).metadata()
        ]);
        
        const tw = templateMetadata.width;
        const th = templateMetadata.height;
        const sw = screenshotMetadata.width;
        const sh = screenshotMetadata.height;
        
        if (!tw || !th || !sw || !sh || tw > sw || th > sh) {
          return null;
        }
        
        const [templateData, screenshotData] = await Promise.all([
          sharp(templatePath).raw().toBuffer(),
          sharp(screenshotBuffer).raw().toBuffer()
        ]);
        
        const best = this.slideMatch(screenshotData, sw, sh, templateData, tw, th);
        if (best.confidence > 0.85) {
          return {
            x: best.x + tw / 2,
            y: best.y + th / 2,
            confidence: best.confidence
          };
        }
      } catch (err) {
        console.error('Template matching error:', err);
      }
    }
    
    return null;
  }

  private slideMatch(
    screenshot: Buffer, sw: number, sh: number,
    template: Buffer, tw: number, th: number
  ): { x: number; y: number; confidence: number } {
    let bestConf = 0;
    let bestX = 0, bestY = 0;
    const channels = 4; // RGBA
    
    for (let y = 0; y <= sh - th; y += 5) {
      for (let x = 0; x <= sw - tw; x += 5) {
        let match = 0;
        const totalPixels = tw * th;
        
        for (let ty = 0; ty < th; ty++) {
          for (let tx = 0; tx < tw; tx++) {
            const sIdx = ((y + ty) * sw + (x + tx)) * channels;
            const tIdx = (ty * tw + tx) * channels;
            
            if (
              screenshot[sIdx] === template[tIdx] &&
              screenshot[sIdx + 1] === template[tIdx + 1] &&
              screenshot[sIdx + 2] === template[tIdx + 2]
            ) {
              match += 1;
            }
          }
        }
        
        const conf = match / totalPixels;
        if (conf > bestConf) {
          bestConf = conf;
          bestX = x;
          bestY = y;
        }
      }
    }
    
    return { x: bestX, y: bestY, confidence: bestConf };
  }
}
