# Testing and documentation

Run `npm test` to build the site and test the generated pages and command workflows. `tests/integration/build.test.mjs` checks the built site, and `tests/integration/commands.test.mjs` runs the commands. The command tests create a temporary site so sample content in the repository stays unchanged.

When changing the renderer, check a regular page, a blog post, a tag page, a localized route, and a configured base path. Check that internal links resolve and that integrations remain controlled by their YAML settings.

Documentation source is stored in this repository under `docs/`. The `rawfeed.github.io` project renders this directory under `/rawfeed-astro/docs/`. A push to `docs/` on `main` asks `rawfeed.github.io` to rebuild, when the `SITE_DISPATCH_TOKEN` secret is set; otherwise its daily rebuild picks up the change. For local preview, set `RAWFEED_ASTRO_DOCS=../rawfeed-astro/docs` in the website checkout and run `npm run serve`.
