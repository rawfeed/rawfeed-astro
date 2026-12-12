# rawfeed-astro

An Astro static site with Rawfeed layouts, styles, and content conventions.

Documentation is available in [docs/README.md](docs/README.md) and published at [rawfeed.github.io/rawfeed-astro/docs/](https://rawfeed.github.io/rawfeed-astro/docs/).

```sh
npm ci
npm run dev
npm run build
npm run preview
```

Use Node.js 22.23.4 or newer. Builds are written to `dist/`. Run `npm run serve` to start the Astro development server on port 4000.

Edit the home page in `index.md`, posts in `_posts/`, pages in `_pages/`, and pixels in `_pixels/`. Drafts in `_drafts/` are available during development. Configure the production URL and base path in `_config.yml`, and appearance, languages, and integrations in `_data/`.

The site reads Rawfeed YAML front matter and Markdown files directly. Liquid in layouts and helpers is rendered during the build. Put public directory listings and files in `pub/`.

Deploy the contents of `dist/` to a static hosting service. Set `url` in `_config.yml` to the production origin to generate absolute URLs in the sitemap and feeds.

## Local commands

Run `npm run help` to list the commands. The general form is `npm run rawfeed -- <command> [options]`. For example:

```sh
npm run create:draft
npm run post:draft
npm run list:posts -- --tag=example
npm run create:page
npm run create:pixel
npm run lang:add -- es
npm run blog:translate -- --lang es --dry-run
npm run blog:translate -- --lang es -a codex
npm run ai:status
npm run headers -- --target nginx
npm run backup
```

Translations use the locally installed tool selected with `-a claude|codex|opencode`. Use `--only posts,pages,pixels,data` to choose content types and `--update` to refresh generated translations. Add `--` before options passed through npm.

| Task | Commands |
| --- | --- |
| Show commands and version | `help`, `version`, `rawfeed` |
| Create and serve a site | `new [path] [--force]`, `dev`, `serve`, `build`, `preview` |
| Manage content | `create:draft`, `create:page`, `create:pixel`, `post:draft`, `list:posts` |
| Restore pages | `restore:contact`, `restore:donate`, `restore:licenses`, `restore:resume` |
| Switch sections | `home:about`, `home:blog`, `blog:enable`, `blog:disable`, `pixels:enable`, `pixels:disable` |
| Manage languages | `lang:add`, `lang:rm`, `lang:remove` |
| Translate | `translate`, `blog:translate`, `page:translate`, `pixel:translate`, `config:translate` |
| Inspect AI tools | `ai:status`, `ai:models -- -a codex` |
| Maintain the site | `doctor`, `headers`, `backup`, `minify`, `clean:cache`, `clean:all` |

Run `npm install` to install dependencies. The build writes static HTML and AVIF/WebP image variants to `dist/`. Choose a different output directory with `npm run build -- --destination another-folder`. Backups require the `zip` executable. Run `npm test` to build the site and check the commands in a temporary directory.
