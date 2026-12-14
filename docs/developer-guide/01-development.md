# Development environment

Install Node.js 22.23.4 or newer and run `npm ci`. Use `npm run serve` for the development server on port 4321 and `npm run build` for a production build.

## npm scripts

`package.json` defines these scripts:

- `rawfeed`: runs `scripts/rawfeed.mjs`, the command line (`npm run rawfeed -- <command>`).
- `serve`: runs the rawfeed `serve` command, the development server on port 4321 (Astro `dev`).
- `build`: runs the rawfeed `build` command, which builds the site and then minifies it.
- `preview`: runs `astro preview`.
- `astro`: runs Astro with the given arguments; `npm run astro stop` stops every Astro server of this project (the background one of `serve` and any `astro dev` or `astro preview` in the foreground).
- `test`: runs `npm run build`, then `node --test`. Browser regressions use Playwright Core with an installed Chrome or Chromium. Set `CHROME_PATH` to the executable if it is outside the usual Linux paths. Without a browser these checks are skipped locally and required in CI. After building, run `node --test tests/browser/site.test.mjs` to repeat just the browser checks.

The production build publishes the Bootstrap stylesheet and bundled JavaScript used by the theme. The full vendored distribution remains available in development. If a custom layout uses another Bootstrap variant, add that variant to `bootstrapRuntime` in `src/pages/assets/[...file].js`.

Bootstrap runs in the `vendor` cascade layer and the compiled Sass in `theme`. The optional `assets/css/custom.css` loads after both and can override regular rules without higher specificity. Important declarations follow the reverse layer order. The sample page at `/any-page/` demonstrates the Markdown components.

The build prints the published file count and the size on disk by directory after minification. This measures deployment size. Browser transfers depend on the page and server compression.

## Project structure

- `src/site.mjs` assembles collections and routes and exposes the site and rendering API. Modules in `src/lib/` handle configuration, content loading, URL helpers, localization, Markdown, Liquid, and syntax highlighting.
- `src/pages/` defines dynamic routes for content, feeds, assets, sitemap, and robots.
- `src/layouts/` holds shared page wrappers and `src/components/` holds reusable UI. `src/components/SitePage.astro` maps the front matter `layout` to a view in `src/views/`. Blog and Pixel views have their own subdirectories. An unknown layout stops the build.
- `src/includes/` holds the Liquid includes (`markdown/`, `feed/`, `assigned`, and `contact/google-apps-script.gs`), and `src/styles/` holds the Sass entry and partials, with theme properties in `src/styles/themes/`. The search index template is in `src/templates/assets/`.
- `src/view.mjs` gives the components the language, paths, screen texts and settings; `src/integrations.mjs` resolves the CAPTCHA and analytics settings.
- Liquid is used only by content (`{% include markdown/... %}` and `{% highlight %}` in posts and pages), the shortcodes in `src/includes/markdown/`, localized browser scripts in `src/scripts/` and the feeds in `src/includes/feed/`.
- `_config/` holds the settings (see [Configuration](../user-guide/04-configuration.md)). `astro.config.mjs` only passes them to Astro, and the CLI imports them directly, so they use erasable TypeScript only (no `enum` or `namespace`) and `.ts` extensions in imports.
- `_config/screen/` holds the interface texts, loaded by `src/site.mjs`. They hold only literal data (no imports, variables or function calls), because the CLI reads them without running them.
- Content folders (`_posts/`, `_pages/`, `_pixels/`, and `_drafts/`) are the ones you edit. `assets/`, `blog/`, `pixels/`, and `pub/` stay in the root.
- `src/scripts/` holds browser code. Use `core/` for shared behavior, `features/` for reusable features and `pages/` for individual views. Register each public filename in `src/pages/assets/[...file].js`. Entries in `scripts` are shared across languages. Entries in `templates` use Liquid and get localized URLs under `/assets/js/<language>/`.
- Public scripts still use `/assets/js/`. Custom layouts that included `page.js` should include `details.js`, `tabs.js` or `charts.js` as needed. Remove references to the empty `pixels.js` and `tags.js`. Use shared `/assets/js/blog.js` for navigation and load the localized `search.js` with Fuse when search is enabled.
- `Default.astro` loads scripts for the rendered content. Blog navigation emits `rawfeed:weblog-content` on initial load and after each panel replacement. Search and tag pagination listen for this event. Use `rawfeed:weblog-leave` to release resources before replacement.
- `scripts/` contains the local command line and maintenance tools (see below).
- `tests/` checks generated routes, assets, and command workflows: `integration/build.test.mjs` for the built site and `integration/commands.test.mjs` for the commands.

The site is generated statically by Astro. Keep content and settings in the existing rawfeed-astro files so that the command line, development server, and production build read the same data.

## Command line layout

`scripts/` is separate from `src/`, which renders the site. The files are:

- `rawfeed.mjs`: the entry point of `npm run rawfeed`. It defines every command with Commander (groups, options, and help examples), and it adapts the `ai` and `help` forms. Commands other than `ai` and `version` stop unless the folder has `_config/index.ts` and `_config/state.json`.
- `lib/ui.mjs`: terminal messages, questions (`ask`, `confirm`), expected failures (`Fail`), and writes that go through a temporary file.
- `lib/project.mjs`: the site checks, the language list, language code normalization, and YAML editing that keeps comments.
- `lib/content.mjs`: `create:*`, `restore:*`, `post:list`, and `post:draft`.
- `lib/sections.mjs`: `home:*` and the `blog:*` and `pixels:*` switches.
- `lib/languages.mjs`: `lang:add` and `lang:rm`.
- `lib/literal.mjs`: reads the `_config/screen/` data modules as literals, without running them. `commands/translate.mjs` and `commands/doctor.mjs` use it.
- `lib/site.mjs`: `serve`, `build`, and `preview` (which run Astro), and `install`, `clean`, `backup`, and `new`.
- `commands/translate.mjs`: the translation commands. It finds the missing and outdated files, builds each request, checks the answer, and writes the file. The AI only translates the text.
- `agents/runner.mjs`: runs Claude Code, Codex, or OpenCode in non-interactive mode, without tools, and reports their models and status.
- `commands/` holds the implementations of `doctor`, `headers`, `minify`, `backup`, `clean`, and the translation commands.
- `templates/`: the example pages used by `restore:*` (`contact.md`, `donate.md`, `licenses.md`, `resume.md`), and `SKILL.md`, the translation instructions installed by `translate --install-skill`.

To add a command, define it in `scripts/rawfeed.mjs` and put its logic in the module for its group. `npm test` runs the commands in a temporary site.

## GitHub releases

After tests pass on a push to `main`, the release job in `.github/workflows/ci.yml` reads the version from `package.json` and creates a GitHub Release tagged `v<version>` at that commit, with generated release notes. If that release already exists, the job skips it. GitHub automatically provides `.zip` and `.tar.gz` source archives for the release.
