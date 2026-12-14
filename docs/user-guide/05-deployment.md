# Deployment

Run `npm run build` and publish the contents of `dist/` with GitHub Pages, Netlify, Cloudflare Pages, or another static host. Set `url` and `base` in `_config/generic/site.ts` before building.

Run `npm run rawfeed -- doctor` to inspect the sitemap, robots rules, and internal links. Response headers such as HSTS are set by the host. `npm run rawfeed -- headers` writes the header files for Netlify, Cloudflare, nginx, and Caddy into `headers/`; use `-t` to choose one host. Copy or include the generated file in your host configuration. The options are described in [Commands](02-commands.md#headers).

The Atom feed uses the path set by `feeds.path` in `_config/generic/site.ts`. The same `feeds` settings enable JSON, per-language, and per-tag feeds (`json`, `languages`, `tags`). The sitemap and `robots.txt` are generated during the build.

## Static files

Place files and folders that should be copied unchanged into the site's root in `public/`. Astro copies them into `dist/` during `npm run build`, preserving subdirectories. For example, `public/CNAME` becomes `dist/CNAME`, and `public/.well-known/example` becomes `dist/.well-known/example`.
