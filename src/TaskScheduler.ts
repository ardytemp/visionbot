import { BrowserController } from './BrowserController';
import { StateManager } from './StateManager';
import { Logger } from './Logger';
import { VisionEngine } from './VisionEngine';
import { ActionExecutor } from './ActionExecutor';
import { PluginLoader } from './PluginSystem';
import { Page } from 'playwright';

function interpolate(value: any, state: any): any {
  if (typeof value === 'string') {
    return value.replace(/\${state\.(\w+)}/g, (_, key) => state.get(key) ?? '');
  }
  if (Array.isArray(value)) {
    return value.map(v => interpolate(v, state));
  }
  if (value && typeof value === 'object') {
    const result: any = {};
    for (const [k, v] of Object.entries(value)) {
      result[k] = interpolate(v, state);
    }
    return result;
  }
  return value;
}

export class TaskScheduler {
  constructor(
    private config: any,
    private browser: BrowserController,
    private state: StateManager,
    private logger: Logger,
    private pluginLoader: PluginLoader
  ) {}

  async execute() {
    await this.browser.launch();
    const page: Page = await this.browser.getPage();
    const vision = new VisionEngine(page);
    const executor = new ActionExecutor(page);
    const context = { page, state: this.state };

    for (const step of this.config.steps) {
      try {
        this.logger.info(`Executing step: ${step.action}`);
        if (step.action === 'goto') {
          await page.goto(interpolate(step.url, this.state));
        } else if (step.action === 'vision') {
          const target = interpolate(step.target, this.state);
          const result = await vision.find(target);
          if (result && step.then === 'click') {
            await executor.click(result.x, result.y);
          }
        } else if (step.action === 'type') {
          const text = interpolate(step.text, this.state);
          await executor.type(text);
        } else if (step.action === 'plugin') {
          const pluginName = interpolate(step.name, this.state);
          const actionName = interpolate(step.actionName || 'run', this.state);
          const rawParams = interpolate(step.params || {}, this.state);
          const actionFn = this.pluginLoader.getAction(pluginName, actionName);
          if (!actionFn) {
            throw new Error(`Plugin action not found: ${pluginName}.${actionName}`);
          }
          const result = await actionFn(rawParams, context);
          this.logger.info(`Plugin ${pluginName}.${actionName} result:`, result);
          if (step.store) {
            this.state.set(step.store, result);
          }
        } else {
          this.logger.warn(`Unknown action: ${step.action}`);
        }
        this.state.set('lastStep', step.action);
      } catch (err) {
        this.logger.error(`Step failed: ${step.action}`, err);
        throw err;
      }
    }
  }
}
