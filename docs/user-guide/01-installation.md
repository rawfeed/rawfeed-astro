# Installation

## Requirements

- Node.js 22.23.4 or newer
- npm
- `curl` for the one-line installer
- `tar` for extracting the downloaded archive
- `zip` for backups
- Claude Code, Codex, or OpenCode installed locally for AI translations

## Install a site

Run the installer from the directory where you want the site created:

```sh
sh -c "$(curl -fsSL https://rawfeed.github.io/install/rawfeed-astro.sh)"
```

The installer creates the `rawfeed-astro` directory by default and installs its dependencies. When it finishes, enter the project directory and start the development server:

```sh
cd rawfeed-astro
npm run serve
```

The server runs at `http://localhost:4321`. The destination must not already exist. To work on RAWFeed Astro itself, clone the [development repository](https://github.com/rawfeed/rawfeed-astro) and follow [Developer setup](../developer-guide/01-development.md).

The installer downloads a GitHub tag archive with `curl` and extracts it with `tar`. By default, it uses `jq` to select the highest numeric stable `x.y.z` tag. To pin a version and skip that lookup, pass `-v 1.0.1` or `-v v1.0.1`. The installer downloads the canonical `v1.0.1` tag. For example:

```sh
sh -c "$(curl -fsSL https://rawfeed.github.io/install/rawfeed-astro.sh)" -- -v 1.0.1
```

The installer automatically repairs the original updater in fresh Astro 1.0.0 and 1.0.1 sites. To repair an existing site, run this from its directory:

```sh
sh -c "$(curl -fsSL https://rawfeed.github.io/install/rawfeed-astro.sh)" -- --repair-updater
```

The repair is safe to repeat. It only changes the updater when the site version and updater match the original. A customized or unsupported updater is left unchanged and reported. The site path is optional; when omitted, the current directory is used.

## Build

```sh
npm run build
npm run preview
```

The static site is written to `dist/`. Deploy that directory to a static host. This project uses Astro and Node.js, without a Ruby build step.
