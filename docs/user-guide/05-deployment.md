# Deployment

Run `npm run build` and publish the contents of `dist/` with GitHub Pages, Netlify, Cloudflare Pages, or another static host. Set `url` and `baseurl` before building.

Run `npm run doctor` to inspect the sitemap, robots rules, and internal links. HSTS and other response policies must be configured at the host. `npm run headers -- --target netlify` generates examples for Netlify, Cloudflare, nginx, and Caddy. Copy the generated file into your host configuration.

The Atom feed uses the path configured by `feed.path`. Settings in `_data/generic.yml` can enable JSON, per-language, and per-tag feeds. The sitemap and `robots.txt` are generated during the build.
