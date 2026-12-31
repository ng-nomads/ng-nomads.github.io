# ng-nomads.github.io

Source of [ngnomads.dev](https://ngnomads.dev/), the ng-nomads main page. It also holds the shared README-to-site builder that each ng-nomads package uses for its own site at `https://<package>.ngnomads.dev/`.

## Layout

- `index.html`, `assets/`, `CNAME`, `robots.txt`, `sitemap.xml`: the main page. `.github/workflows/pages.yml` publishes them.
- `readme-site/`: the builder (`build.mjs`, `template.html`, `style.css`). It turns a `README.md` into a one-page site.
- `tools.json`, `scripts/`: the list of tools, and the scripts that write the tool sections from it.
- `.github/workflows/readme-site.yml`: the reusable workflow that runs the builder and deploys to GitHub Pages.

## Publish a package site

Add this file to the package repo as `.github/workflows/pages.yml`:

```yaml
name: Pages
on: { push: { branches: [main] }, workflow_dispatch: {} }
permissions: { contents: read, pages: write, id-token: write }
jobs:
  site:
    uses: ng-nomads/ng-nomads.github.io/.github/workflows/readme-site.yml@main
    with: { name: tailwind2css, npm: '@ng-nomads/tailwind2css', github: ng-nomads/tailwind2css, url: 'https://tailwind2css.ngnomads.dev/' }
```

Then set Pages source to "GitHub Actions" in the package repo, and point `<package>.ngnomads.dev` (CNAME) at `ng-nomads.github.io`. Leave `github` empty for a private repo.

## Run the builder locally

```sh
cd readme-site && npm ci
node build.mjs --repo ../../some-package --out /tmp/site --name some-package \
  --npm @ng-nomads/some-package --github ng-nomads/some-package --url https://some-package.ngnomads.dev/
```

Relative images in the README are copied to the output. Relative file links become GitHub links when `--github` is set.

## Add a tool

1. Add one entry to `tools.json`.
2. Run `node scripts/which-tool.mjs` to update the main page.
3. For each tool site that has a landing page, run `node scripts/other-tools.mjs ../<repo>/landing/index.html <toolId>`.

README sites read `tools.json` at build time. Their next build shows the new tool.

## Licence

MIT
