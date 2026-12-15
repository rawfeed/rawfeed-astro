# Configuration

The settings of the site live in `_config/`. Edit the `.ts` files by hand. `_config/state.json` holds the values the commands write: the language list and the blog and pixel switches. Changing `url` or `base` requires restarting the development server.

| File | Settings |
| --- | --- |
| `_config/generic/site.ts` (`siteConfig`) | `url`, `base`, `title`, `author`, `seo.image`, `feeds`, `permalinks`, `tags`, `pixels.output`, `pagination` |
| `_config/generic/i18n.ts` | `language.default` and Astro's `i18n` option |
| `_config/generic/theme.ts` | `theme.default`, `colors.accent`, `default` (separator, width, font, and more), `sass` |
| `_config/generic/markdown.ts` | `github_alerts`, `heading_anchors` |
| `_config/integrations.ts` | `integrations` (Astro integrations) and `services` (CSP, Google, Plausible, Umami, GoatCounter, CAPTCHA) |
| `_config/state.json` | `languages`, `blog.published`, `blog.pagination`, `pixels.published` |

`_config/vite.ts`, `_config/types.ts` and `_config/index.ts` hold the development server plugin, the types and the re-exports. You do not need to edit them.

## URL and languages

In `_config/generic/site.ts`, set `url` to the site's origin, such as `https://example.com`, and `base` to a subpath such as `/blog` when needed. These settings affect asset paths, canonical URLs, feeds, and the sitemap.

In `_config/generic/i18n.ts`, `language.default` sets the language used by files at the root. The other languages are listed in `languages` in `_config/state.json`, and each one gets its own folders and URL prefix. Add or remove one with `lang:add` and `lang:rm`. Interface text lives in `_config/screen/*.ts`, with per-language overrides in `_config/screen/<code>/`.

## Appearance and integrations

`theme.default` in `_config/generic/theme.ts` sets the theme for visitors who have not chosen one with the theme button: `auto` (the default) follows the visitor's system preference, `light` or `dark` always starts with that theme. A visitor's choice is kept in their browser and wins over this setting.

In `_config/generic/theme.ts`, `colors.accent.light` and `colors.accent.dark` set the accent color of each theme (hex values): links, buttons, the focus outline and the card hover. Set optional hex colors for `background`, `text`, `muted`, and `border` under `colors.palette.light` or `colors.palette.dark`. Each omitted value uses the bundled theme color. Fonts, width, rounding and the separator are in `default`, in the same file.

In `_config/screen/blog.ts`, `blog.list.description` and `blog.list.tags` show each post's `description` and tags below its title in the post lists: the blog, the tag pages, the archive and the categories. Set either to `false` to hide it.

The tags page and the categories page (`_pages/categories.md`) list each term with its number of posts; each term has a page of its own with its posts, such as `/blog/categories/<name>/`. The archive page (`_pages/archive.md`) lists the years on top and the posts of each year below.

Navigation is in `_config/screen/navbar.ts`. Sass is in `src/styles/`, and browser behavior is in `src/scripts/`.

In `_config/screen/navbar.ts`, set `navbar.avatar.shape` to `square` or `hexagon`. The default is `square`, which preserves the current appearance and follows `default.rounding` from `_config/generic/theme.ts`. `hexagon` uses a fuller, rounded hexagon with its point at the top for the header avatar and its enlarged modal image; the hexagon shape takes precedence over `default.rounding`.

In `_config/screen/blog.ts`, use `blog.search.loading`, `blog.search.load_error` and `blog.search.retry` to customize the loading message, error message and retry button. The index loads when search opens. Retrying keeps the current query. Use `blog.search.no_results` for a successful search with no matches.

Comments are disabled by default. To enable them, set `blog.post.comments.provider` in `_config/screen/blog.ts` to `giscus` or `disqus` and fill in the fields for that provider. For Giscus, set `repo`, `repo_id`, and `category_id`. Configure cookie consent in `_config/screen/footer.ts`. Contact form, CAPTCHA, analytics and CSP are in `services` in `_config/integrations.ts`: `services.captcha`, `services.google`, `services.plausible`, `services.umami`, `services.goatcounter` and `services.csp`. Fill in the credentials for any integration before publishing. `npm run rawfeed -- doctor` reports incomplete settings.

The Markdown alerts and heading anchors are in `_config/generic/markdown.ts`.

## Routes and output

In `_config/generic/site.ts`, `feeds` sets the Atom feed path and the extra feeds (JSON, per-language, and per-tag), `permalinks` the addresses of posts and pixels, `tags` the tag pages, and `pagination` the pagination. Whether the blog and the pixels are shown is set with `blog:enable`, `blog:disable`, `pixels:enable` and `pixels:disable`, which write `_config/state.json`. Run `npm run rawfeed -- build --destination output` to choose another output directory.

## Upgrading from the `config/` directory

Move your existing site settings, `state.json`, and any translated `screen/` files from `config/` to their corresponding paths in `_config/`. If the update already created `_config/`, merge your local changes into it so you keep the updated project files.

## Upgrading from `_config.yml` and `_data/`

`_config.yml` and the `_data/` folder (`_data/generic.yml`, `_data/screen/*.yml` and their language folders) are no longer read, and there is no automatic migration. Move the values by hand into `_config/`. `npm run rawfeed -- doctor` warns while `_config.yml` is present. A site with its own `_sass/` or `_includes/` folder moves them to `src/styles/` and `src/includes/` and sets `sass.sass_dir` in `_config/generic/theme.ts`.

| Old key | New key |
| --- | --- |
| `_config.yml` `url` | `url` in `_config/generic/site.ts` |
| `_config.yml` `baseurl` | `base` in `_config/generic/site.ts` |
| `_config.yml` `feed.path` | `feeds.path` in `_config/generic/site.ts` |
| `_config.yml` `permalink` | `permalinks.posts` in `_config/generic/site.ts` |
| `_config.yml` `collections.pixels.permalink`, `collections.pixels.output` | `permalinks.pixels` and `pixels.output` in `_config/generic/site.ts` |
| `_config.yml` `jekyll-archives` | `tags` (`enabled`, `layout`, `permalink`) in `_config/generic/site.ts` |
| `_config.yml` `pagination` | `pagination` in `_config/generic/site.ts` |
| `_config.yml` `defaults` (`published` of posts and pixels) | `blog.published` and `pixels.published` in `_config/state.json` (use `blog:disable`, `pixels:disable`) |
| `_config.yml` `sass` | `sass` in `_config/generic/theme.ts` |
| `_config.yml` `markdown`, `kramdown`, `include`, `exclude` | No longer used |
| `_data/generic.yml` `default` | `default` in `_config/generic/theme.ts` |
| `_data/generic.yml` `title`, `author`, `seo`, `feeds` | Same names in `_config/generic/site.ts` |
| `_data/generic.yml` `layout.language.default` | `language.default` in `_config/generic/i18n.ts` |
| `_data/generic.yml` `layout.language.available` | `languages` in `_config/state.json` (use `lang:add` and `lang:rm`) |
| `_data/generic.yml` `layout.colors.accent` | `colors.accent.light` and `colors.accent.dark` in `_config/generic/theme.ts` |
| `_data/generic.yml` `theme.default` | `theme.default` in `_config/generic/theme.ts` |
| `_data/generic.yml` `content.github_alerts`, `content.heading_anchors` | `github_alerts` and `heading_anchors` in `_config/generic/markdown.ts` |
| `_data/screen/head.yml` `head` | `services` in `_config/integrations.ts` (`csp`, `google`, `plausible`, `umami`, `goatcounter`, `captcha` keep their names) |
| `_data/screen/<name>.yml` | `_config/screen/<name>.ts` (the same keys, as `export default { ... };`) |
| `_data/screen/<code>/` | `_config/screen/<code>/` |
| `_sass/` | `src/styles/` (set `sass.sass_dir`) |
| `_includes/` | `src/includes/` |

A language can still override these settings with `_config/screen/<code>/generic.ts` or `_config/screen/<code>/head.ts`, using the key shapes of the old files, as default exports.

## Social icons

Edit `_config/screen/socials.ts` to display social links as icons. Set `socials.enable` and `socials.icons.enable` to `true`. Set `socials.icons.position` to `navbar`, `footer`, or `home`. The default position is `navbar`, and only one position is displayed at a time. Set `socials.icons.enable` to `false` to hide the icons while keeping the configured text links available.

| Position | Placement |
| --- | --- |
| `navbar` (default) | Beside the site name and description, or below them on narrow screens |
| `footer` | Above the footer credits |
| `home` | After the home content, including the terminal shortcuts when present |

Add an optional `icon` property to each link you want displayed visually. Its value uses two Font Awesome Free classes, the family and the icon name. For example, `fa-brands fa-github`, `fa-brands fa-instagram`, and `fa-solid fa-envelope`. Find available icons in the [Font Awesome Free catalog](https://fontawesome.com/search?ic=free), then use the class names shown for the icon. The project includes the free brand and solid icon sets locally. Links without an `icon` remain in the terminal and Markdown text lists, but do not appear in the icon row. If an icon class cannot be resolved, the build logs a warning and skips that icon. Each displayed icon uses the link's `title` for its tooltip and accessible name.

## Resume item classes

In `_config/screen/resume.ts`, each object in `sidebar.contact.items` and `sidebar.skills.section` accepts an optional `classes` string. The theme adds its space-separated CSS classes to that contact row or skills group. For example, set `classes: 'mb-4'` to add bottom margin. Leave it empty or omit it to use the default styling.

## Resume email links and donation button text

In `_config/screen/resume.ts`, a bare email address in `sidebar.contact.items[].link` is converted to a `mailto:` link. Regular URLs continue to open as external links. In `_config/screen/donate.ts`, set `donate.open_button.text` to customize the label for donation service links. It defaults to `Open` when omitted. The copy button label remains controlled by `donate.copy_button.text`.
