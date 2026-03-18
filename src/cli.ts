#!/usr/bin/env node
import { Command } from 'commander';
import { VisionBot } from './VisionBot';

const program = new Command();
program
  .name('visionbot')
  .description('CLI for VisionBot')
  .version('0.1.0')
  .argument('<config>', 'Path to config file')
  .option('-s, --session <name>', 'Session name for persistence', 'default')
  .action(async (config, options) => {
    const bot = new VisionBot(config, options.session);
    await bot.run();
  });

program.parse(process.argv);
