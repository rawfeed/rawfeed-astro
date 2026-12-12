# Development environment

Install Node.js 22.23.4 or newer and run `npm ci`. Use `npm run dev` for the Astro development server and `npm run build` for a production build.

## Project structure

- `src/site.mjs` loads Rawfeed settings and content, then renders the Jekyll-compatible Liquid and Markdown.
- `src/pages/` defines dynamic routes for content, feeds, assets, sitemap, and robots.
- `src/layouts/` and `src/components/` contain Astro layouts and components. The renderer still supports legacy Liquid templates and content during migration.
- `_layouts/`, `_includes/`, `_sass/`, `assets/`, `_data/`, and content folders retain the Rawfeed organization.
- `scripts/` contains the local command line and maintenance tools.
- `tests/` checks generated routes, assets, and command workflows.

The site is generated statically by Astro. Keep content and settings in the existing Rawfeed files so that the command line, development server, and production build read the same data.
