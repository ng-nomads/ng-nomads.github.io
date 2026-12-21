// The small files next to index.html: robots.txt, sitemap.xml, CNAME and 404.html.

/**
 * @param {string} url Site URL that ends with a slash.
 * @returns {{robots: string, sitemap: string, cname: string}}
 */
export function siteFiles(url) {
  return {
    robots: `User-agent: *\nAllow: /\n\nSitemap: ${url}sitemap.xml\n`,
    sitemap: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${url}</loc></url>\n</urlset>\n`,
    cname: `${new URL(url).host}\n`,
  };
}

/**
 * A short page for a missing address. It links back to the package page.
 * @param {string} name Package name.
 * @param {string} url Site URL that ends with a slash.
 * @param {string} css The inlined style sheet.
 */
export function notFoundPage(name, url, css) {
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Page not found – ${name}</title><meta name="robots" content="noindex"><meta name="color-scheme" content="light dark">
<link rel="icon" href="${url}favicon.svg" type="image/svg+xml"><style>${css}</style></head>
<body><main class="notfound"><h1>Page not found</h1>
<p>This address does not exist. Even nomads take a wrong turn.</p>
<p><a href="${url}">Back to ${name}</a> · <a href="https://ngnomads.dev/" target="_blank" rel="noopener">ng-nomads</a></p></main></body></html>
`;
}
