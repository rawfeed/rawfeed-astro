# Installation

## Requirements

- Node.js 22.23.4 or newer
- npm
- `zip` for backups
- Claude Code, Codex, or OpenCode installed locally for AI translations

## Start a site

Clone the repository, install dependencies, and start Astro:

```sh
git clone https://github.com/rawfeed/rawfeed-astro.git
cd rawfeed-astro
npm ci
npm run serve
```

Use `npm run serve` to start on port 4321.

## Create a new site

Create an independent site copy with `npm run rawfeed -- new my-site`. Then install its dependencies before using it:

```sh
npm run rawfeed -- new my-site
cd my-site
npm install
npm run serve
```

Pass `--force` to use a non-empty destination. Existing files that would be overwritten are saved in a backup directory inside the target.

## Build

```sh
npm run build
npm run preview
```

The static site is written to `dist/`. Deploy that directory to a static host. This project uses Astro and Node.js, without a Ruby build step.
