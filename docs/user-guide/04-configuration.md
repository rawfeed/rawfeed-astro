# Configuration

## URL and languages

Edit `_config.yml`. Set `url` to the site's origin, such as `https://example.com`, and `baseurl` to a subpath such as `/blog` when needed. These settings affect asset paths, canonical URLs, feeds, and the sitemap.

In `_data/generic.yml`, `layout.language.default` sets the language used by files at the root. `available` lists the languages by code, the default one included; each other language gets its own folders and URL prefix. Interface text lives in `_data/screen/*.yml`, with per-language overrides in `_data/screen/<code>/`.

## Appearance and integrations

`theme.default` in `_data/generic.yml` sets the theme for visitors who have not chosen one with the theme button: `auto` (the default) follows the visitor's system preference, `light` or `dark` always starts with that theme. A visitor's choice is kept in their browser and wins over this setting.

In `_data/generic.yml`, `layout.colors.accent` sets the accent color of each theme (`light` and `dark`, as hex values): links, buttons, the focus outline and the card hover.

In `_data/screen/blog.yml`, `blog.list.description` and `blog.list.tags` show each post's `description` and tags below its title in the post lists: the blog, the tag pages, the archive and the categories. Set either to `false` to hide it.

The tags page and the categories page (`_pages/categories.md`) list each term with its number of posts; each term has a page of its own with its posts, such as `/blog/categories/<name>/`. The archive page (`_pages/archive.md`) lists the years on top and the posts of each year below.

Tune fonts, width, rounding, colors, and navigation in `_data/`. Sass is in `_sass/`, and browser behavior is in `assets/js/`.

Configure search and comments in `_data/screen/blog.yml`, contact forms, CAPTCHA, analytics, and CSP in `_data/screen/head.yml`, and cookie consent in `_data/screen/footer.yml`. Fill in the credentials for any integration before publishing. `npm run rawfeed -- doctor` reports incomplete settings.

## Routes and output

Use `pagination`, `permalink`, `jekyll-archives`, `feed`, and `defaults` in `_config.yml` to control URLs, publication, tag archives, feeds, and pagination. `_data/generic.yml` also configures the extra feeds (JSON, per-language, and per-tag), SEO, languages, Markdown alerts, and heading anchors. Run `npm run rawfeed -- build --destination output` to choose another output directory.
