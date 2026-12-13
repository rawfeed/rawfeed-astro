# Developing RAWFeed Astro

This guide covers the local toolchain, common workflows, configuration, and code layout for working on this repository. For using the `rawfeed` commands to manage a site, see the [user guide](docs/README.md).

## Install the tools

- Install [Node.js](https://nodejs.org/en/download) 22.23.4 or newer; npm is included with Node.js.
- Install Git to clone the repository.
- Install `zip` if you need to use the CLI backup command.
- Install Chrome or Chromium if you want to run the browser checks. Playwright Core is included as a development dependency; set `CHROME_PATH` if the browser is outside the usual paths.
- Install Claude Code, Codex, or OpenCode only if you plan to use the AI translation commands.

Check versions, clone the project, and install locked dependencies:

```sh
node --version
npm --version
git clone https://github.com/rawfeed/rawfeed-astro.git
cd rawfeed-astro
npm ci
```

## Run and build

| Command | What it does |
| --- | --- |
| `npm run serve` | Starts the Astro development server at `http://localhost:4321` |
| `npm run build` | Creates and optimizes the production site in `dist/` |
| `npm run preview` | Serves the latest production build locally |
| `npm test` | Builds the site, then runs the Node test suite |
| `npm run rawfeed` | Lists the RAWFeed CLI commands |

Pass Astro options after `--`, for example `npm run rawfeed -- serve --port 8080`. The Astro wrapper accepts `npm run astro -- <astro arguments>`; `npm run astro -- stop` stops the background development server started by RAWFeed.

Build output goes to `dist/`. To test a deployment under a subpath, set `base` in `_config/generic/site.ts` before building. Set `url` to the production origin so feeds and the sitemap use absolute URLs.

## Configure the site

| Path | Purpose |
| --- | --- |
| `_config/generic/site.ts` | Canonical URL, base path, title, author, permalinks, feeds, tags, and pagination |
| `_config/generic/theme.ts` | Theme and appearance settings |
| `_config/generic/i18n.ts` | Languages and localization behavior |
| `_config/screen/` | Literal interface text organized by page or feature |
| `_config/integrations.ts` | Optional integrations |
| `_config/state.json` | CLI-managed section state; use section commands to change it |
| `index.md`, `_posts/`, `_drafts/`, `_pages/`, `_pixels/` | Home page, posts, drafts, pages, and gallery content |

Configuration modules use TypeScript with erasable types only. The CLI reads selected configuration files as literal data, so keep `_config/screen/` files to exported data and avoid imports, variables, or function calls there. `astro.config.mjs` passes values from `_config/` to Astro; make site changes in `_config/` rather than duplicating them in Astro config.

## Project structure

- `src/site.mjs` loads content and builds route data; `src/lib/` contains loading, localization, Markdown, Liquid, URL, and highlighting helpers.
- `src/pages/` defines routes for content, feeds, assets, sitemap, and robots files.
- `src/layouts/`, `src/components/`, and `src/views/` contain page shells, reusable UI, and page-specific layouts.
- `src/includes/` contains Liquid includes and Markdown helpers; `src/styles/` contains Sass and theme styles.
- `src/scripts/` contains browser scripts. Public scripts are registered in `src/pages/assets/[...file].js`.
- `scripts/rawfeed.mjs` defines the CLI; `scripts/lib/`, `scripts/commands/`, `scripts/agents/`, and `scripts/templates/` contain its implementation and templates.
- `tests/` contains unit, integration, and browser checks.
- `_config/`, content folders, `assets/`, and `pub/` are site data and public resources.

Content uses YAML front matter and Markdown. Liquid is available in supported content and helper templates. Keep changes to the existing content and configuration conventions so the CLI, development server, and production build consume the same data.

## Tests and useful references

Run `npm test` after changes. Browser checks use an installed Chrome or Chromium; without a browser they are skipped locally. You can run just the browser suite with `node --test tests/browser/site.test.mjs` after building.

- [Testing guide](docs/developer-guide/02-testing.md)
- [Development internals](docs/developer-guide/01-development.md)
- [CLI reference](docs/user-guide/02-commands.md)
- [Configuration guide](docs/user-guide/04-configuration.md)
