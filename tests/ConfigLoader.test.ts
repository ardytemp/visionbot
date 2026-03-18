import { ConfigLoader } from '../src/ConfigLoader';
import * as fs from 'fs';
import * as path from 'path';

describe('ConfigLoader', () => {
  const testConfigPath = path.join(__dirname, 'fixtures', 'test-config.yaml');

  beforeAll(() => {
    const fixtureDir = path.dirname(testConfigPath);
    if (!fs.existsSync(fixtureDir)) fs.mkdirSync(fixtureDir, { recursive: true });
    fs.writeFileSync(testConfigPath, `
name: Test Bot
browser:
  headless: true
steps:
  - action: goto
    url: https://example.com
  - action: type
    text: hello
`);
  });

  afterAll(() => {
    if (fs.existsSync(testConfigPath)) fs.unlinkSync(testConfigPath);
    const fixtureDir = path.dirname(testConfigPath);
    if (fs.existsSync(fixtureDir) && fs.readdirSync(fixtureDir).length === 0) {
      fs.rmdirSync(fixtureDir);
    }
  });

  test('should load valid config', () => {
    const config = ConfigLoader.load(testConfigPath);
    expect(config.name).toBe('Test Bot');
    expect(config.browser).toBeDefined();
    if (config.browser) {
      expect(config.browser.headless).toBe(true);
    }
    expect(config.steps).toHaveLength(2);
    expect(config.steps[0].action).toBe('goto');
  });

  test('should reject invalid config', () => {
    const invalidPath = path.join(__dirname, 'invalid.yaml');
    fs.writeFileSync(invalidPath, 'name: Test\nbrowser: false'); // invalid shape
    expect(() => ConfigLoader.load(invalidPath)).toThrow();
    fs.unlinkSync(invalidPath);
  });
});
