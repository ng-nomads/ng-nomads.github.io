#!/usr/bin/env node
// Build a one-page site from a package README.
// Usage: node readme-site/build.mjs --repo <path> --out <dir> --name <name> --npm <@scope/name> [--github <owner/repo>] --url <https://name.ngnomads.dev/>
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve, relative, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from './lib/args.mjs';
import { renderReadme } from './lib/render.mjs';
import { siteFiles, notFoundPage } from './lib/site-files.mjs';
import { loadTools } from '../scripts/lib/tools.mjs';
import { otherToolsHtml } from '../scripts/lib/other-tools-html.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const esc = (/** @type {string} */ s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const write = (/** @type {string} */ file, /** @type {string} */ text) => { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, text); };

const args = parseArgs(process.argv.slice(2));
const repo = resolve(args.repo);
const out = resolve(args.out);
const readmePath = join(repo, 'README.md');
if (!existsSync(readmePath)) { console.error(`No README.md in ${repo}`); process.exit(1); }

/** @type {{description?: string, version?: string}} */
const pkg = existsSync(join(repo, 'package.json')) ? JSON.parse(readFileSync(join(repo, 'package.json'), 'utf8')) : {};
const rendered = renderReadme(readFileSync(readmePath, 'utf8'), { github: args.github });
const description = (pkg.description || rendered.summary || `${args.name}, an ng-nomads package for Angular.`).trim();
const title = `${args.name} – ${description.length > 70 ? description.slice(0, 67).trimEnd() + '…' : description}`;
const css = readFileSync(join(here, 'style.css'), 'utf8');

// Copy relative images into the output, only from inside the repo.
for (const image of rendered.images) {
  const source = resolve(repo, decodeURIComponent(image));
  const inside = relative(repo, source);
  if (inside.startsWith('..') || isAbsolute(inside) || !existsSync(source)) { console.warn(`Skipped image: ${image}`); continue; }
  mkdirSync(dirname(join(out, inside)), { recursive: true });
  copyFileSync(source, join(out, inside));
}

const toc = rendered.toc.map((h) => `<li class="l${h.level}"><a href="#${esc(h.id)}">${esc(h.text)}</a></li>`).join('');
const githubLink = args.github ? `\n    <a href="https://github.com/${esc(args.github)}" target="_blank" rel="noopener">GitHub</a>` : '';
const sameAs = [`https://www.npmjs.com/package/${args.npm}`, ...(args.github ? [`https://github.com/${args.github}`] : [])];
const jsonld = JSON.stringify({
  '@context': 'https://schema.org', '@type': 'SoftwareSourceCode', name: args.name, description, url: args.url,
  license: 'https://opensource.org/licenses/MIT', ...(pkg.version ? { version: pkg.version } : {}),
  author: { '@type': 'Organization', name: 'ng-nomads', url: 'https://ngnomads.dev/' }, sameAs,
}).replace(/</g, '\\u003c');
const content = /<h1[\s>]/.test(rendered.html) ? rendered.html : `<h1>${esc(args.name)}</h1>\n${rendered.html}`;

// The other tools: all tools from ../tools.json, without this package.
const otherTools = otherToolsHtml(loadTools().filter((tool) => tool.npm !== args.npm));

const values = { title: esc(title), description: esc(description), url: args.url, name: esc(args.name), npm: esc(args.npm), mark: "favicon.svg", githubLink, toc, content, jsonld, css, otherTools };
const page = readFileSync(join(here, 'template.html'), 'utf8').replace(/\{\{(\w+)\}\}/g, (_, key) => values[/** @type {keyof typeof values} */ (key)] ?? '');
write(join(out, 'index.html'), page);
write(join(out, '404.html'), notFoundPage(esc(args.name), args.url, css));
const files = siteFiles(args.url);
write(join(out, 'robots.txt'), files.robots);
write(join(out, 'sitemap.xml'), files.sitemap);
write(join(out, 'CNAME'), files.cname);
copyFileSync(join(here, '..', 'assets', 'favicon.svg'), join(out, 'favicon.svg'));
copyFileSync(join(here, '..', 'assets', 'byline.woff2'), join(out, 'byline.woff2'));
console.log(`Built ${args.name} -> ${out} (${rendered.toc.length} toc entries, ${rendered.images.length} images)`);
