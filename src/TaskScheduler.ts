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

  async executeWithRetry(fn: () => Promise<any>, maxRetries = 3): Promise<any> {
    let lastError: any;
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await fn();
      } catch (err) {
        lastError = err;
        this.logger.warn(`Attempt ${attempt} failed, retrying...`, err);
        if (attempt < maxRetries) {
          await new Promise(resolve => setTimeout(resolve, 1000 * Math.pow(2, attempt)));
        }
      }
    }
    throw lastError;
  }

  async execute() {
    await this.browser.launch();
    const page: Page = await this.browser.getPage();
    const vision = new VisionEngine(page);
    const executor = new ActionExecutor();
    const context = { page, state: this.state, vision, executor };

    for (const step of this.config.steps) {
      try {
        this.logger.info(`Executing step: ${step.action}`);
        const interpolatedStep = interpolate(step, this.state);
        
        if (interpolatedStep.action === 'goto') {
          await this.executeWithRetry(async () => {
            await page.goto(interpolatedStep.url, { waitUntil: 'networkidle' });
          });
        } else if (interpolatedStep.action === 'clickText') {
          const result = await vision.find({ type: 'text', text: interpolatedStep.text });
          if (!result) throw new Error(`Text not found: ${interpolatedStep.text}`);
          await executor.click(result.x, result.y, page);
        } else if (interpolatedStep.action === 'clickImage') {
          const result = await vision.find({ type: 'image', template: interpolatedStep.template });
          if (!result) throw new Error(`Image not found: ${interpolatedStep.template}`);
          await executor.click(result.x, result.y, page);
        } else if (interpolatedStep.action === 'type') {
          await executor.type(interpolatedStep.text, page);
        } else if (interpolatedStep.action === 'scroll') {
          await executor.scroll(interpolatedStep.deltaY || 500, page);
        } else if (interpolatedStep.action === 'wait') {
          await new Promise(resolve => setTimeout(resolve, interpolatedStep.ms || 1000));
        } else if (interpolatedStep.action === 'plugin') {
          const pluginName = interpolatedStep.name;
          const actionName = interpolatedStep.actionName || 'run';
          const rawParams = interpolatedStep.params || {};
          const actionFn = this.pluginLoader.getAction(pluginName, actionName);
          if (!actionFn) {
            throw new Error(`Plugin action not found: ${pluginName}.${actionName}`);
          }
          const result = await this.executeWithRetry(async () => await actionFn(rawParams, context));
          this.logger.info(`Plugin ${pluginName}.${actionName} result:`, result);
          if (interpolatedStep.store) {
            this.state.set(interpolatedStep.store, result);
          }
        } else {
          this.logger.warn(`Unknown action: ${interpolatedStep.action}`);
        }
        this.state.set('lastStep', interpolatedStep.action);
      } catch (err) {
        this.logger.error(`Step failed: ${step.action}`, err);
        throw err;
      }
    }
  }
}
