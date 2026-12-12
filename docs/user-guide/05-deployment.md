# Deployment

Run `npm run build` and publish the contents of `dist/` with GitHub Pages, Netlify, Cloudflare Pages, or another static host. Set `url` and `baseurl` before building.

Run `npm run rawfeed -- doctor` to inspect the sitemap, robots rules, and internal links. Response headers such as HSTS are set by the host. `npm run rawfeed -- headers` writes the header files for Netlify, Cloudflare, nginx, and Caddy into `headers/`; use `-t` to choose one host. Copy or include the generated file in your host configuration. The options are described in [Commands](02-commands.md#headers).

The Atom feed uses the path configured by `feed.path`. Settings in `_data/generic.yml` can enable JSON, per-language, and per-tag feeds. The sitemap and `robots.txt` are generated during the build.
