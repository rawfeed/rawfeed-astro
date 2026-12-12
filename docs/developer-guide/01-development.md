# Development environment

Install Node.js 22.23.4 or newer and run `npm ci`. Use `npm run dev` for the Astro development server and `npm run build` for a production build.

## npm scripts

`package.json` defines these scripts:

- `rawfeed`: runs `scripts/rawfeed.mjs`, the command line (`npm run rawfeed -- <command>`).
- `dev`: runs `astro dev` directly.
- `serve`: runs the rawfeed `serve` command, the development server on port 4000.
- `build`: runs the rawfeed `build` command, which builds the site and then minifies it.
- `preview`: runs `astro preview`.
- `test`: runs `npm run build`, then `node --test`.

## Project structure

- `src/site.mjs` loads rawfeed-astro settings and content, then renders the Jekyll-compatible Liquid and Markdown.
- `src/pages/` defines dynamic routes for content, feeds, assets, sitemap, and robots.
- `src/layouts/` and `src/components/` contain Astro layouts and components. The renderer still supports legacy Liquid templates and content during migration.
- `_layouts/`, `_includes/`, `_sass/`, `assets/`, `_data/`, and content folders retain the rawfeed-astro organization.
- `scripts/` contains the local command line and maintenance tools (see below).
- `tests/` checks generated routes, assets, and command workflows: `build.test.mjs` for the built site and `commands.test.mjs` for the commands.

The site is generated statically by Astro. Keep content and settings in the existing rawfeed-astro files so that the command line, development server, and production build read the same data.

## Command line layout

`scripts/` is separate from `src/`, which renders the site. The files are:

- `rawfeed.mjs`: the entry point of `npm run rawfeed`. It defines every command with Commander (groups, options, and help examples), and it adapts the `ai` and `help` forms. Commands other than `ai` and `version` stop unless the folder has a `_config.yml`.
- `lib/ui.mjs`: terminal messages, questions (`ask`, `confirm`), expected failures (`Fail`), and writes that go through a temporary file.
- `lib/project.mjs`: the site checks, the language list, language code normalization, and YAML editing that keeps comments.
- `lib/content.mjs`: `create:*`, `restore:*`, `post:list`, and `post:draft`.
- `lib/sections.mjs`: `home:*` and the `blog:*` and `pixels:*` switches.
- `lib/languages.mjs`: `lang:add` and `lang:rm`.
- `lib/site.mjs`: `dev`, `serve`, `build`, and `preview` (which run Astro), and `install`, `clean`, `backup`, and `new`.
- `translate.mjs`: the translation commands. It finds the missing and outdated files, builds each request, checks the answer, and writes the file. The AI only translates the text.
- `agents.mjs`: runs Claude Code, Codex, or OpenCode in non-interactive mode, without tools, and reports their models and status.
- `maintenance.mjs`: `doctor`, `headers`, and `minify`.
- `templates/`: the example pages used by `restore:*` (`contact.md`, `donate.md`, `licenses.md`, `resume.md`), and `SKILL.md`, the translation instructions installed by `translate --install-skill`.

To add a command, define it in `scripts/rawfeed.mjs` and put its logic in the module for its group. `npm test` runs the commands in a temporary site.
