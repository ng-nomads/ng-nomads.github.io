// Shared helpers: read tools.json, escape HTML and replace a marked block.
import { readFileSync, writeFileSync } from 'node:fs';

/** @typedef {{id: string, name: string, url: string, npm: string, need: string, use: string, command: string}} Tool */

/** @returns {Tool[]} */
export function loadTools() {
  return JSON.parse(readFileSync(new URL('../../tools.json', import.meta.url), 'utf8')).tools;
}

/** @param {string} text */
export const esc = (text) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Replace the text between <!-- name:start --> and <!-- name:end --> in a file.
 * @param {string} file HTML file.
 * @param {string} name Marker name.
 * @param {string} html New block.
 */
export function replaceBlock(file, name, html) {
  const block = new RegExp(`(<!-- ${name}:start -->)[\\s\\S]*?(<!-- ${name}:end -->)`);
  const page = readFileSync(file, 'utf8');
  if (!block.test(page)) throw new Error(`No ${name} markers in ${file}`);
  writeFileSync(file, page.replace(block, (_, start, end) => `${start}\n${html}\n  ${end}`));
}
