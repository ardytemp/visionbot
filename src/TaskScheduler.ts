import { BrowserController } from './BrowserController';
import { StateManager } from './StateManager';
import { Logger } from './Logger';
import { VisionEngine, VisionResult } from './VisionEngine';
import { ActionExecutor } from './ActionExecutor';
import { Page } from 'playwright';

export class TaskScheduler {
  constructor(
    private config: any,
    private browser: BrowserController,
    private state: StateManager,
    private logger: Logger
  ) {}

  async execute() {
    await this.browser.launch();
    const page: Page = await this.browser.getPage();
    const vision = new VisionEngine(page);
    const executor = new ActionExecutor(page);

    for (const step of this.config.steps) {
      try {
        this.logger.info(`Executing step: ${step.action}`);
        if (step.action === 'goto') {
          await page.goto(step.url);
        } else if (step.action === 'vision') {
          const target = step.target;
          const result: VisionResult | null = await vision.find(target);
          if (result && step.then === 'click') {
            await executor.click(result.x, result.y);
          }
        } else if (step.action === 'type') {
          await executor.type(step.text);
        } else if (step.action === 'plugin') {
          this.logger.info(`Plugin ${step.name} with params:`, step.params);
        }
        this.state.set('lastStep', step.action);
      } catch (err) {
        this.logger.error(`Step failed: ${step.action}`, err);
        throw err;
      }
    }
  }
}
