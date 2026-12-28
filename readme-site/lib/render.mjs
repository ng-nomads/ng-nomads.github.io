// Markdown to HTML: GFM, heading ids, a table of contents, code blocks with copy buttons, and image paths.
import { Marked } from 'marked';
import { gfmHeadingId, getHeadingList } from 'marked-gfm-heading-id';

const escapeHtml = (/** @type {string} */ s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const isRelative = (/** @type {string} */ u) => !/^([a-z][a-z0-9+.-]*:|\/\/|#|\/)/i.test(u);
// Plain text of a rendered header cell, safe inside an attribute. Entities that marked made stay as they are.
const toLabel = (/** @type {string} */ html) =>
  html.replace(/<[^>]+>/g, '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;').trim();

/**
 * Render a README.
 * @param {string} markdown README text.
 * @param {{github: string}} options Repo slug, to turn relative file links into GitHub links.
 * @returns {{html: string, toc: {id: string, text: string, level: number}[], images: string[], title: string, summary: string}}
 */
export function renderReadme(markdown, { github }) {
  const marked = new Marked({ gfm: true });
  marked.use(gfmHeadingId());
  const images = new Set();
  let blockId = 0;
  marked.use({
    renderer: {
      code({ text, lang }) {
        const id = `code-${++blockId}`;
        const label = escapeHtml((lang || 'code').split(/\s/)[0]);
        return `<div class="code"><div class="code-head"><span>${label}</span><button class="copy" type="button" data-copy="${id}" aria-label="Copy this code">Copy</button></div><pre tabindex="0" id="${id}"><code>${escapeHtml(text)}</code></pre></div>\n`;
      },
      table(token) {
        const labels = token.header.map((c) => toLabel(/** @type {string} */ (this.parser.parseInline(c.tokens))));
        const head = this.tablerow({ text: token.header.map((c) => this.tablecell(c)).join('') });
        const cell = (c, i) => this.tablecell(c).replace('<td', () => `<td data-label="${labels[i]}"`);
        const body = token.rows.map((r) => this.tablerow({ text: r.map(cell).join('') })).join('');
        return `<div class="table-wrap"><table class="cards"><thead>${head}</thead><tbody>${body}</tbody></table></div>\n`;
      },
      image({ href, title, text }) {
        if (isRelative(href)) images.add(href.split(/[?#]/)[0]);
        const t = title ? ` title="${escapeHtml(title)}"` : '';
        return `<img src="${escapeHtml(href)}" alt="${escapeHtml(text)}"${t} loading="lazy">`;
      },
      link({ href, title, tokens }) {
        let target = href;
        if (github && isRelative(href)) target = `https://github.com/${github}/blob/main/${href.replace(/^\.\//, '')}`;
        const t = title ? ` title="${escapeHtml(title)}"` : '';
        const newTab = /^https?:\/\//.test(target) ? ' target="_blank" rel="noopener"' : '';
        return `<a href="${escapeHtml(target)}"${t}${newTab}>${this.parser.parseInline(tokens)}</a>`;
      },
    },
  });
  let html = /** @type {string} */ (marked.parse(markdown));
  // Images written as raw HTML: collect their relative paths too.
  for (const m of html.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)) if (isRelative(m[1])) images.add(m[1].split(/[?#]/)[0]);
  // A paragraph made only of images and image links is a badge row.
  html = html.replace(/<p>((?:\s*(?:<a [^>]*>)?<img [^>]*>(?:<\/a>)?\s*)+)<\/p>/g, (all, inner) =>
    /img\.shields\.io|badge/i.test(inner) ? `<p class="badges">${inner}</p>` : all);
  // Only a leading h1 is the page title. Any other h1 becomes an h2, so the page keeps one h1 and the contents list stays useful.
  const headings = getHeadingList();
  let seenTitle = false;
  const demote = (/** @type {number} */ level, /** @type {string} */ id) => {
    if (level !== 1) return level;
    if (!seenTitle && headings[0]?.id === id) { seenTitle = true; return 1; }
    html = html.replace(new RegExp(`<h1( id="${id}"[^>]*>[\\s\\S]*?)</h1>`), '<h2$1</h2>');
    return 2;
  };
  const toc = headings.map((h) => ({ id: h.id, text: h.text, level: demote(h.level, h.id) })).filter((h) => h.level === 2 || h.level === 3);
  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
  const firstP = html.replace(/<div class="code">[\s\S]*?<\/div>\n/g, '').match(/<p>(?!<img)([\s\S]*?)<\/p>/);
  const plain = (/** @type {string|undefined} */ s) => (s || '').replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();
  return { html, toc, images: [...images], title: plain(h1?.[1]), summary: plain(firstP?.[1]).slice(0, 200) };
}
