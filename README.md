# rawfeed-astro

An Astro static site with rawfeed-astro layouts, styles, and content conventions.

Documentation is available in [docs/README.md](docs/README.md) and published at [rawfeed.github.io/rawfeed-astro/docs/](https://rawfeed.github.io/rawfeed-astro/docs/).

```sh
npm ci
npm run serve
npm run build
npm run preview
```

Use Node.js 22.23.4 or newer. Builds are written to `dist/`. Run `npm run serve` to start the Astro development server on port 4321.

Edit the home page in `index.md`, posts in `_posts/`, pages in `_pages/`, and pixels in `_pixels/`. Drafts in `_drafts/` are available during development. Configure the production URL and base path in `_config/generic/site.ts`, and appearance, languages, and integrations in `_config/`. See [Configuration](docs/user-guide/04-configuration.md).

The site reads rawfeed-astro YAML front matter and Markdown files directly. Liquid in layouts and helpers is rendered during the build. Put public directory listings and files in `pub/`.

Deploy the contents of `dist/` to a static hosting service. Set `url` in `_config/generic/site.ts` to the production origin to generate absolute URLs in the sitemap and feeds.

## Local commands

Run project commands from the site folder with `npm run rawfeed -- <command> [options]`, which mirrors `bundle exec rawfeed <command>` in rawfeed-jekyll. Run `npm run rawfeed` to list the commands, grouped, with a description of each. For example:

```sh
npm run rawfeed -- create:draft
npm run rawfeed -- post:draft
npm run rawfeed -- post:list --tag=example
npm run rawfeed -- create:page
npm run rawfeed -- create:pixel
npm run rawfeed -- lang:add es
npm run rawfeed -- blog:translate --lang es --dry-run
npm run rawfeed -- blog:translate --lang es -a codex
npm run rawfeed ai -a codex -lm
npm run rawfeed ai status
npm run rawfeed -- headers --target nginx
npm run rawfeed -- backup
```

Show help for one command with `npm run rawfeed -- help blog:translate`, `npm run rawfeed -- blog:translate help`, or `npm run rawfeed -- blog:translate --help`. The forms are equivalent. Without `--`, npm keeps options like `--help` for itself. Unknown options and extra arguments are errors, except for `serve`, `build`, and `preview`, which pass their options to Astro. `npm run rawfeed -- build --help` shows Astro's options; `npm run rawfeed -- help build` shows rawfeed's help.

Translations use the locally installed tool selected with `-a claude|codex|opencode`. Use `--dry-run` to list the files without translating, and `--update` to refresh outdated translations. With `translate`, `--only posts,pages,pixels,data` chooses the content types, and `--install-skill` copies the translation instructions for the agents. Details are in [docs/user-guide/02-commands.md](docs/user-guide/02-commands.md).

| Task | Commands |
| --- | --- |
| Show commands and version | `help`, `version`, `rawfeed` |
| Create and serve a site | `new [path] [--force]`, `install`, `serve`, `build`, `preview`, `test` |
| Manage content | `create:draft`, `create:page`, `create:pixel`, `post:draft`, `post:list` |
| Restore pages | `restore:contact`, `restore:donate`, `restore:licenses`, `restore:resume` |
| Switch sections | `home:about`, `home:blog`, `blog:enable`, `blog:disable`, `pixels:enable`, `pixels:disable` |
| Manage languages | `lang:add`, `lang:rm` |
| Translate | `translate`, `blog:translate`, `page:translate`, `pixel:translate`, `config:translate` |
| Inspect AI tools | `ai status`, `ai -a codex -lm` |
| Maintain the site | `doctor`, `headers`, `backup`, `minify`, `clean:cache`, `clean:all` |

Run `npm install` to install dependencies. The build writes static HTML to `dist/`, re-optimizes its JPEG and PNG images, and writes WebP and AVIF copies. Choose a different output directory with `npm run rawfeed -- build --destination another-folder`. Backups require the `zip` executable. Run `npm test` to build the site and check the commands in a temporary directory.
