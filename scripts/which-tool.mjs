#!/usr/bin/env node
// Write the tool list "Which tool do I need?" (section #projects) into index.html from tools.json.
// Usage: node scripts/which-tool.mjs
import { fileURLToPath } from 'node:url';
import { loadTools, esc, replaceBlock } from './lib/tools.mjs';

const link = (href, text) => `<a href="${esc(href)}" target="_blank" rel="noopener">${text}</a>`;

/** The Site, npm and GitHub links of a tool. A tool with "github": false has no GitHub link. */
function links(tool) {
  const items = [link(tool.url, 'Site'), link(`https://www.npmjs.com/package/${tool.npm}`, 'npm')];
  if (tool.github !== false) items.push(link(`https://github.com/ng-nomads/${tool.id}`, 'GitHub'));
  return items.join('');
}

/** @param {import('./lib/tools.mjs').Tool} tool */
function card(tool) {
  const id = `wt-${esc(tool.id)}`;
  const name = esc(tool.name);
  return `        <article class="card">
          <header class="card-head">
            <div>
              <h3><a href="${esc(tool.url)}" target="_blank" rel="noopener">${name}</a></h3>
              <p class="tagline">${esc(tool.need)}</p>
            </div>
            <div class="downloads" data-downloads="${esc(tool.npm)}"></div>
          </header>
          <p>${esc(tool.use)}</p>
          <div class="install"><code id="${id}">${esc(tool.command)}</code><button class="copy" type="button" data-copy="${id}" aria-label="Copy the ${name} command">Copy</button></div>
          <div class="links">${links(tool)}</div>
        </article>`;
}

const tools = loadTools();
const html = `  <section id="projects" aria-labelledby="projects-title">
    <div class="wrap">
      <h2 id="projects-title">Which tool do I need?</h2>
      <p class="intro">Find your task. Each tool does one job and works alone. All ${tools.length} are open source under the MIT licence, and each has its own site.</p>
      <div class="cards">
${tools.map(card).join('\n')}
      </div>
    </div>
  </section>`;

replaceBlock(fileURLToPath(new URL('../index.html', import.meta.url)), 'projects', html);
console.log('Updated index.html');
