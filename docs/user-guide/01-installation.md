# Installation

## Requirements

- Git
- Node.js 22.23.4 or newer
- npm
- `curl` for the one-line installer
- `zip` for backups
- Claude Code, Codex, or OpenCode installed locally for AI translations

## Install a site

Run this command from the directory where you want the site created:

```sh
sh -c "$(curl -fsSL https://rawfeed.github.io/install/rawfeed-astro.sh)"
cd rawfeed-astro
npm run serve
```

The installer asks for a destination (default: `rawfeed-astro`), clones the project, removes Git history and development-only documentation/tests, and installs dependencies. Git, Node.js 22.23.4 or newer, and npm are required. The server runs at `http://localhost:4321`.

Pass a destination after `--` to skip the prompt:

```sh
sh -c "$(curl -fsSL https://rawfeed.github.io/install/rawfeed-astro.sh)" -- my-site
cd my-site
npm run serve
```

The destination must not already exist. To work on RAWFeed Astro itself, clone the [development repository](https://github.com/rawfeed/rawfeed-astro) and follow [Developer setup](../developer-guide/01-development.md).

## Build

```sh
npm run build
npm run preview
```

The static site is written to `dist/`. Deploy that directory to a static host. This project uses Astro and Node.js, without a Ruby build step.
