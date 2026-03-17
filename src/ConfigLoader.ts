import * as fs from 'fs';
import * as yaml from 'yaml';
import { z } from 'zod';

const configSchema = z.object({
  name: z.string(),
  plugins: z.array(z.string()).optional(),
  browser: z.object({
    stealth: z.boolean().optional(),
    headless: z.boolean().optional(),
    userAgent: z.string().optional()
  }).optional(),
  steps: z.array(z.any())
});

export class ConfigLoader {
  static load(path: string) {
    const content = fs.readFileSync(path, 'utf8');
    const doc = yaml.parse(content);
    return configSchema.parse(doc);
  }
}
