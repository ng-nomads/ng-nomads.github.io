#!/usr/bin/env node
// Write "Which tool do I need?" into index.html from tools.json.
// Usage: node scripts/which-tool.mjs
import { fileURLToPath } from 'node:url';
import { loadTools, esc, replaceBlock } from './lib/tools.mjs';

/** @param {import('./lib/tools.mjs').Tool} tool */
function card(tool) {
  const id = `wt-${esc(tool.id)}`;
  const name = esc(tool.name);
  return `        <article class="card">
          <h3>${esc(tool.need)}</h3>
          <a class="tool-link" href="${esc(tool.url)}" target="_blank" rel="noopener">${name}</a>
          <p>${esc(tool.use)}</p>
          <div class="install"><code id="${id}">${esc(tool.command)}</code><button class="copy" type="button" data-copy="${id}" aria-label="Copy the ${name} command">Copy</button></div>
        </article>`;
}

const html = `  <section id="which-tool" aria-labelledby="which-tool-title">
    <div class="wrap">
      <h2 id="which-tool-title">Which tool do I need?</h2>
      <p class="intro">Find your task. Each tool does one job and works alone.</p>
      <div class="tool-grid">
${loadTools().map(card).join('\n')}
      </div>
    </div>
  </section>`;

replaceBlock(fileURLToPath(new URL('../index.html', import.meta.url)), 'which-tool', html);
console.log('Updated index.html');
