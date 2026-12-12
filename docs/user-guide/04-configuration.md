# Configuration

## URL and languages

Edit `_config.yml`. Set `url` to the site's origin, such as `https://example.com`, and `baseurl` to a subpath such as `/blog` when needed. These settings affect asset paths, canonical URLs, feeds, and the sitemap.

In `_data/generic.yml`, `layout.language.default` sets the language used by files at the root. `available` lists the languages by code, the default one included; each other language gets its own folders and URL prefix. Interface text lives in `_data/screen/*.yml`, with per-language overrides in `_data/screen/<code>/`.

## Appearance and integrations

Tune fonts, width, rounding, colors, and navigation in `_data/`. Sass is in `_sass/`, and browser behavior is in `assets/js/`.

Configure search and comments in `_data/screen/blog.yml`, contact forms, CAPTCHA, analytics, and CSP in `_data/screen/head.yml`, and cookie consent in `_data/screen/footer.yml`. Fill in the credentials for any integration before publishing. `npm run rawfeed -- doctor` reports incomplete settings.

## Routes and output

Use `pagination`, `permalink`, `jekyll-archives`, `feed`, and `defaults` in `_config.yml` to control URLs, publication, tag archives, feeds, and pagination. `_data/generic.yml` also configures the extra feeds (JSON, per-language, and per-tag), SEO, languages, Markdown alerts, and heading anchors. Run `npm run rawfeed -- build --destination output` to choose another output directory.
