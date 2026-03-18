import { BrowserController } from './BrowserController';
import { TaskScheduler } from './TaskScheduler';
import { ConfigLoader } from './ConfigLoader';
import { Logger } from './Logger';
import { StateManager } from './StateManager';
import { PluginLoader } from './PluginSystem';

export class VisionBot {
  constructor(private configPath: string, private sessionName = 'default') {}

  async run() {
    const logger = new Logger();
    try {
      const config = ConfigLoader.load(this.configPath);
      const browser = new BrowserController(config.browser, this.sessionName);
      const state = new StateManager();
      const pluginLoader = new PluginLoader(config.plugins || []);
      await pluginLoader.loadAll();
      const scheduler = new TaskScheduler(config, browser, state, logger, pluginLoader);
      
      // Graceful shutdown handling
      process.on('SIGINT', async () => {
        logger.info('Shutting down...');
        await browser.close();
        process.exit(0);
      });
      
      await scheduler.execute();
      await browser.close();
      logger.info('VisionBot completed successfully');
    } catch (error) {
      logger.error('VisionBot failed', error);
      throw error;
    }
  }
}
