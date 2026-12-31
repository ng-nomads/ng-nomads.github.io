#!/usr/bin/env node
// Write "Try our other tools" into a landing page.
// Usage: node scripts/other-tools.mjs <file.html> <toolId>
import { loadTools, replaceBlock } from './lib/tools.mjs';
import { otherToolsHtml } from './lib/other-tools-html.mjs';

const [file, toolId] = process.argv.slice(2);
const tools = loadTools();

if (!file || !tools.some((tool) => tool.id === toolId)) {
  console.error('Usage: node scripts/other-tools.mjs <file.html> <toolId from tools.json>');
  process.exit(1);
}
replaceBlock(file, 'other-tools', otherToolsHtml(tools.filter((tool) => tool.id !== toolId)));
console.log(`Updated ${file} (without ${toolId})`);
