// The "Try our other tools" section. Used by the landing pages and by the README sites.
import { esc } from './tools.mjs';

/** @param {import('./tools.mjs').Tool} tool */
const card = (tool) => `        <li><a href="${esc(tool.url)}" target="_blank" rel="noopener">
          <strong>${esc(tool.need)}</strong>
          <span class="tool-name">${esc(tool.name)}</span>
          <span>${esc(tool.use)}</span>
        </a></li>`;

/**
 * @param {import('./tools.mjs').Tool[]} tools Tools to show.
 * @returns {string}
 */
export function otherToolsHtml(tools) {
  return `  <section id="other-tools" class="other-tools" aria-labelledby="other-tools-title">
    <div class="wrap">
      <h2 id="other-tools-title">Try our other tools</h2>
      <p class="intro">Each tool does one job and works alone.</p>
      <ul class="tool-list">
${tools.map(card).join('\n')}
      </ul>
    </div>
  </section>`;
}
