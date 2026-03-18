export interface Plugin {
  name: string;
  actions: Record<string, (params: any, context: any) => Promise<any>>;
}

export class PluginLoader {
  private plugins: Map<string, Plugin> = new Map();
  constructor(private pluginNames: string[]) {}

  async loadAll() {
    for (const name of this.pluginNames) {
      try {
        let pluginModule: any;
        try {
          pluginModule = require(name);
        } catch (e) {
          pluginModule = require(`./plugins/${name}`);
        }
        if (!pluginModule.actions) {
          console.warn(`Plugin ${name} has no actions`);
          continue;
        }
        this.plugins.set(name, { name, actions: pluginModule.actions });
      } catch (err) {
        console.error(`Failed to load plugin ${name}:`, err);
      }
    }
  }

  getAction(pluginName: string, actionName: string) {
    return this.plugins.get(pluginName)?.actions[actionName];
  }

  getAllActions() {
    const result: Record<string, Record<string, any>> = {};
    for (const [name, plugin] of this.plugins) {
      result[name] = { ...plugin.actions };
    }
    return result;
  }
}
