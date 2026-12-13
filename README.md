<div align="center">
  <img src="https://raw.githubusercontent.com/rawfeed/rawfeed-brand/refs/heads/main/SVG/rawfeed-mark.svg" alt="RAWFeed" width="120">
  <br>
  <strong>Astro</strong>
  <br><br>
  <sub>A minimalist, feature-rich RAWFeed site built with Astro.</sub>
  <br><br>
  <a href="https://astro.build/"><img src="https://img.shields.io/badge/Astro-7.5%2B-BC52EE?logo=astro&logoColor=white" alt="Astro 7.5 or newer"></a>
  <a href="https://nodejs.org/"><img src="https://img.shields.io/badge/Node.js-22.23.4%2B-339933?logo=nodedotjs&logoColor=white" alt="Node.js 22.23.4 or newer"></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-CC%20BY%204.0-blue" alt="CC BY 4.0"></a>
  <br>
  <a href="https://github.com/rawfeed/rawfeed-astro/actions/workflows/ci.yml"><img src="https://github.com/rawfeed/rawfeed-astro/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/rawfeed/rawfeed-astro/issues"><img src="https://img.shields.io/github/issues/rawfeed/rawfeed-astro" alt="GitHub issues"></a>
  <a href="https://github.com/rawfeed/rawfeed-astro/pulls"><img src="https://img.shields.io/github/issues-pr/rawfeed/rawfeed-astro" alt="GitHub pull requests"></a>
  <br><br>
  <a href="https://rawfeed.github.io/rawfeed-astro/docs/">Documentation</a>
</div>

## About

RAWFeed Astro is a customizable static site for blogs, personal pages, and portfolios. It combines Astro's build workflow with RAWFeed's terminal-inspired home page and content tools. The source content is Markdown with YAML front matter; the site is generated as static files ready for any static host.

## Features

- Terminal-style home page with navigation, language selection, and light/dark themes.
- Blog with search, tags, categories, archives, pagination, and Atom/JSON feed options.
- Pixels gallery, resume, contact, donate, and license pages.
- Localized content and interface labels, with commands to add languages and translate content.
- Markdown helpers for alerts, tabs, details, charts, images, and video.
- Image optimization with WebP and AVIF variants, minified output, and deployment headers.
- `rawfeed` CLI for creating content, configuring sections, backups, translations, and maintenance.

## Quick start

Install Git, curl, npm, and Node.js 22.23.4 or newer, then run the installer from the directory where you want to create your site:

```sh
sh -c "$(curl -fsSL https://rawfeed.github.io/install/rawfeed-astro.sh)"
cd rawfeed-astro
npm run serve
```

Open [http://localhost:4321](http://localhost:4321). Run `npm run build` to generate the production site in `dist/`, and `npm run preview` to inspect it locally.

The installer asks for a destination (default: `rawfeed-astro`) and creates a clean site without Git history, developer documentation, or tests. Pass a destination after `--` to skip the prompt. To work on RAWFeed Astro itself, clone the [development repository](https://github.com/rawfeed/rawfeed-astro) directly. Set the production URL and base path in `_config/generic/site.ts` before deploying `dist/`.

## Content and configuration

- Edit the home page in `index.md`, posts in `_posts/`, drafts in `_drafts/`, pages in `_pages/`, and gallery entries in `_pixels/`.
- Put public files and directory listings in `pub/`; static assets live in `assets/`.
- Set the canonical URL and deployment base in `_config/generic/site.ts`. Configure appearance, languages, and integrations in `_config/`.
- Run `npm run rawfeed` to list commands. For example: `npm run rawfeed -- create:draft`, `npm run rawfeed -- create:page`, or `npm run rawfeed -- lang:add es`.

## Documentation

- [User guides and command reference](https://rawfeed.github.io/rawfeed-astro/docs/)
- [Developer setup and internals](https://github.com/rawfeed/rawfeed-astro/blob/main/DEVELOPMENT.md)
- [Installation](https://rawfeed.github.io/rawfeed-astro/docs/user-guide/01-installation/)
- [Writing content](https://rawfeed.github.io/rawfeed-astro/docs/user-guide/03-content/)
- [Configuration](https://rawfeed.github.io/rawfeed-astro/docs/user-guide/04-configuration/)
- [Deployment](https://rawfeed.github.io/rawfeed-astro/docs/user-guide/05-deployment/)

The documentation is also published at [rawfeed.github.io/rawfeed-astro/docs](https://rawfeed.github.io/rawfeed-astro/docs/).

## License

This project is licensed under [Creative Commons Attribution 4.0 International](LICENSE).
