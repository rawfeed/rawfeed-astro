# Configuration

The settings of the site live in `config/`. Edit the `.ts` files by hand. `config/state.json` holds the values the commands write: the language list and the blog and pixel switches. Changing `url` or `base` requires restarting the development server.

| File | Settings |
| --- | --- |
| `config/generic/site.ts` (`siteConfig`) | `url`, `base`, `title`, `author`, `seo.image`, `feeds`, `permalinks`, `tags`, `pixels.output`, `pagination` |
| `config/generic/i18n.ts` | `language.default` and Astro's `i18n` option |
| `config/generic/theme.ts` | `theme.default`, `colors.accent`, `default` (separator, width, font, and more), `sass` |
| `config/generic/markdown.ts` | `github_alerts`, `heading_anchors` |
| `config/integrations.ts` | `integrations` (Astro integrations) and `services` (CSP, Google, Plausible, Umami, GoatCounter, CAPTCHA) |
| `config/state.json` | `languages`, `blog.published`, `blog.pagination`, `pixels.published` |

`config/vite.ts`, `config/types.ts` and `config/index.ts` hold the development server plugin, the types and the re-exports. You do not need to edit them.

## URL and languages

In `config/generic/site.ts`, set `url` to the site's origin, such as `https://example.com`, and `base` to a subpath such as `/blog` when needed. These settings affect asset paths, canonical URLs, feeds, and the sitemap.

In `config/generic/i18n.ts`, `language.default` sets the language used by files at the root. The other languages are listed in `languages` in `config/state.json`, and each one gets its own folders and URL prefix. Add or remove one with `lang:add` and `lang:rm`. Interface text lives in `config/screen/*.ts`, with per-language overrides in `config/screen/<code>/`.

## Appearance and integrations

`theme.default` in `config/generic/theme.ts` sets the theme for visitors who have not chosen one with the theme button: `auto` (the default) follows the visitor's system preference, `light` or `dark` always starts with that theme. A visitor's choice is kept in their browser and wins over this setting.

In `config/generic/theme.ts`, `colors.accent.light` and `colors.accent.dark` set the accent color of each theme (hex values): links, buttons, the focus outline and the card hover. Fonts, width, rounding and the separator are in `default`, in the same file.

In `config/screen/blog.ts`, `blog.list.description` and `blog.list.tags` show each post's `description` and tags below its title in the post lists: the blog, the tag pages, the archive and the categories. Set either to `false` to hide it.

The tags page and the categories page (`_pages/categories.md`) list each term with its number of posts; each term has a page of its own with its posts, such as `/blog/categories/<name>/`. The archive page (`_pages/archive.md`) lists the years on top and the posts of each year below.

Navigation is in `config/screen/navbar.ts`. Sass is in `src/styles/`, and browser behavior is in `assets/js/`.

Configure search and comments in `config/screen/blog.ts`, and cookie consent in `config/screen/footer.ts`. Contact form, CAPTCHA, analytics and CSP are in `services` in `config/integrations.ts`: `services.captcha`, `services.google`, `services.plausible`, `services.umami`, `services.goatcounter` and `services.csp`. Fill in the credentials for any integration before publishing. `npm run rawfeed -- doctor` reports incomplete settings.

The Markdown alerts and heading anchors are in `config/generic/markdown.ts`.

## Routes and output

In `config/generic/site.ts`, `feeds` sets the Atom feed path and the extra feeds (JSON, per-language, and per-tag), `permalinks` the addresses of posts and pixels, `tags` the tag pages, and `pagination` the pagination. Whether the blog and the pixels are shown is set with `blog:enable`, `blog:disable`, `pixels:enable` and `pixels:disable`, which write `config/state.json`. Run `npm run rawfeed -- build --destination output` to choose another output directory.

## Upgrading from `_config.yml` and `_data/`

`_config.yml` and the `_data/` folder (`_data/generic.yml`, `_data/screen/*.yml` and their language folders) are no longer read, and there is no automatic migration. Move the values by hand into `config/`. `npm run rawfeed -- doctor` warns while `_config.yml` is present. A site with its own `_sass/` or `_includes/` folder moves them to `src/styles/` and `src/includes/` and sets `sass.sass_dir` in `config/generic/theme.ts`.

| Old key | New key |
| --- | --- |
| `_config.yml` `url` | `url` in `config/generic/site.ts` |
| `_config.yml` `baseurl` | `base` in `config/generic/site.ts` |
| `_config.yml` `feed.path` | `feeds.path` in `config/generic/site.ts` |
| `_config.yml` `permalink` | `permalinks.posts` in `config/generic/site.ts` |
| `_config.yml` `collections.pixels.permalink`, `collections.pixels.output` | `permalinks.pixels` and `pixels.output` in `config/generic/site.ts` |
| `_config.yml` `jekyll-archives` | `tags` (`enabled`, `layout`, `permalink`) in `config/generic/site.ts` |
| `_config.yml` `pagination` | `pagination` in `config/generic/site.ts` |
| `_config.yml` `defaults` (`published` of posts and pixels) | `blog.published` and `pixels.published` in `config/state.json` (use `blog:disable`, `pixels:disable`) |
| `_config.yml` `sass` | `sass` in `config/generic/theme.ts` |
| `_config.yml` `markdown`, `kramdown`, `include`, `exclude` | No longer used |
| `_data/generic.yml` `default` | `default` in `config/generic/theme.ts` |
| `_data/generic.yml` `title`, `author`, `seo`, `feeds` | Same names in `config/generic/site.ts` |
| `_data/generic.yml` `layout.language.default` | `language.default` in `config/generic/i18n.ts` |
| `_data/generic.yml` `layout.language.available` | `languages` in `config/state.json` (use `lang:add` and `lang:rm`) |
| `_data/generic.yml` `layout.colors.accent` | `colors.accent.light` and `colors.accent.dark` in `config/generic/theme.ts` |
| `_data/generic.yml` `theme.default` | `theme.default` in `config/generic/theme.ts` |
| `_data/generic.yml` `content.github_alerts`, `content.heading_anchors` | `github_alerts` and `heading_anchors` in `config/generic/markdown.ts` |
| `_data/screen/head.yml` `head` | `services` in `config/integrations.ts` (`csp`, `google`, `plausible`, `umami`, `goatcounter`, `captcha` keep their names) |
| `_data/screen/<name>.yml` | `config/screen/<name>.ts` (the same keys, as `export default { ... };`) |
| `_data/screen/<code>/` | `config/screen/<code>/` |
| `_sass/` | `src/styles/` (set `sass.sass_dir`) |
| `_includes/` | `src/includes/` |

A language can still override these settings with `config/screen/<code>/generic.ts` or `config/screen/<code>/head.ts`, using the key shapes of the old files, as default exports.
