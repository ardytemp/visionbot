import { BrowserController } from './BrowserController';
import { TaskScheduler } from './TaskScheduler';
import { ConfigLoader } from './ConfigLoader';
import { Logger } from './Logger';
import { StateManager } from './StateManager';

export class VisionBot {
  constructor(private configPath: string) {}
  async run() {
    const logger = new Logger();
    try {
      const config = ConfigLoader.load(this.configPath);
      const browser = new BrowserController(config.browser);
      const state = new StateManager();
      const scheduler = new TaskScheduler(config, browser, state, logger);
      await scheduler.execute();
    } catch (error) {
      logger.error('VisionBot failed', error);
      throw error;
    }
  }
}
