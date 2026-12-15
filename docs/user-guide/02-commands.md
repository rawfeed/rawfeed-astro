# Commands

Run project commands from the site folder with `npm run rawfeed -- <command> [options]`, which mirrors `bundle exec rawfeed <command>` in rawfeed-jekyll. The `ai` commands are the exception: write them without `--`, as shown in [AI translations](#ai-translations).

Run `npm run rawfeed` to list all commands, grouped, with a description of each. Show help for one command with `npm run rawfeed -- help blog:translate`, `npm run rawfeed -- blog:translate help`, or `npm run rawfeed -- blog:translate --help`. The forms are equivalent.

Unknown options and extra arguments are errors, except for `serve`, `build`, and `preview`, which pass their options to Astro. `npm run rawfeed -- build --help` shows Astro's options; `npm run rawfeed -- help build` shows rawfeed-astro's help for `build`.

## Development and maintenance

| Command | Purpose |
| --- | --- |
| `install` | Install the dependencies (`npm install`) |
| `serve` | Start the development server on port 4321 |
| `build`, `preview` | Build the production site, minifying it, or preview it |
| `test` | Build the site and run the tests (same as `npm test`) |
| `help`, `version` | Show command help or version |
| `new [path] [--force]` | Create an independent site copy (default folder: `my-site`) |
| `clean:cache`, `clean:all` | Remove `.astro`, `node_modules/.vite` and `dist/` |
| `minify` | Minify HTML, JavaScript, and images in `dist/` |
| `backup [-d dir] [-a path]` | Create a ZIP backup |
| `doctor [path]` | Check site configuration and internal links |
| `headers [options]` | Generate security headers for Netlify, Cloudflare, nginx, or Caddy |

`clean:cache`, `clean:all`, `clean --cache`, and `clean --all` all remove the same folders.

`build` and `minify` also re-optimize the JPEG and PNG images in `dist/`, write WebP and AVIF copies next to them, and use those copies through `<picture>` elements in the HTML.

`new` copies the site without `node_modules`, `dist`, `.git`, `.astro`, `tmp`, and `headers`. Run `npm install` in the new folder before using it. Files in the destination that would be overwritten are moved to a `rawfeed-backup-<time>` folder inside it. Pass `--force` to use a destination that is not empty.

`backup` writes to `tmp/`. With `-d`, it writes to another folder, which must already exist. `-a` adds a path inside the project and can be repeated; paths outside the project are skipped. Symbolic links are not included. The `zip` executable is required.

`doctor` checks `url` and `base` in `_config/generic/site.ts`, `robots.txt`, the sitemap, internal links, the contact form, comments, and analytics. It warns when a `_config.yml` is still present, because that file is no longer read. Internal links are checked in `dist/`, so run `build` first. It exits with status 1 when it finds errors.

### Check the production output

Build the site and run `npm run rawfeed -- doctor --all` to check the generated `dist/` along with the existing deployment settings and internal links. The optional checks also work individually.

| Option | Checks |
| --- | --- |
| `--html` | Duplicate IDs and missing image `alt` attributes |
| `--assets` | Missing local source maps referenced by CSS or JavaScript |
| `--seo` | Canonical URLs on indexable pages that declare robots metadata |

HTML findings fail the command. Source map and canonical findings are warnings. The command reports existing deployment configuration warnings as usual.


### Headers

`headers` writes one file per host into `headers/<target>/`:

| Option | Meaning |
| --- | --- |
| `-t, --target <targets>` | `netlify`, `cloudflare`, `nginx`, `caddy`, or `all` (default). Repeat the option or separate names with commas |
| `-o, --output <dir>` | Output folder (default: `headers`) |
| `--frame-ancestors <sources>` | Value of the CSP `frame-ancestors` (default: `'self'`) |
| `--coep <mode>` | `credentialless` or `require-corp`. Off by default: it can block embeds such as YouTube and Giscus, so test every page before using it |
| `--preload` | Add `preload` to the HSTS header |
| `-f, --force` | Replace existing files (otherwise the command stops) |

The files set HSTS, `Cross-Origin-Opener-Policy`, the `frame-ancestors` policy, `X-Content-Type-Options`, `Referrer-Policy`, and `Permissions-Policy`. Copy `_headers` (Netlify and Cloudflare) to the root of the published folder. Include `rawfeed-headers.conf` in the nginx server block, and import `rawfeed-headers.caddy` in the Caddy site block. Check the result with `curl -I https://your-site/`.

## Content and sections

- `create:draft`, `create:page`, `create:pixel` ask for a title and create the file. `--lang <code>` writes to that language's folder (for example `_drafts/pt-br/`), `--ref <ref>` sets the `ref` shared by the translations, and `-y` replaces an existing file without asking.
- `post:draft` asks which draft to move into `_posts/`, or all of them. `--lang` limits the list to one language. Without it, the drafts of every language folder are listed.
- `post:list` accepts `--tag`, `--date` (a prefix such as `2026-01`), and `--lang`. Without `--lang`, it lists the posts of every language folder.
- `restore:contact`, `restore:donate`, `restore:licenses`, `restore:resume` write an example page to `_pages/` (or `_pages/<code>/` with `--lang`) with `published: false`. They ask before overwriting a file; `-y` skips the question.
- `home:about`, `home:blog` change the home page.
- `blog:enable`, `blog:disable`, `pixels:enable`, `pixels:disable` switch site sections. They write `blog` and `pixels` in `_config/state.json` and change the section pages in `_pages/<lang>/`. The previous `_config/state.json` is kept as `_config/state.json.bak`.
- `lang:add CODE` prepares a language: it copies the interface data, the pages, the home page, and the section pages into `_config/screen/<code>/` and `_pages/<code>/`, and adds the code to `languages` in `_config/state.json`. Existing copies are kept. Then translate the copies.
- `lang:rm CODE` lists the folders and files it deletes and asks before removing them; `-y` skips the question.

Set `date=YYYY-MM-DD` before a content command to choose its date, for example `date=2026-01-02 npm run rawfeed -- create:draft`.

## AI translations

The translation command reads `scripts/templates/SKILL.md` from the project. For interactive use, `npm run rawfeed -- translate --install-skill` copies it to `.claude/skills/rawfeed-translate/SKILL.md` and `.agents/skills/rawfeed-translate/SKILL.md` in the site directory.

Translation instructions include page and post front matter `tags` and `categories`. Translated values containing spaces use YAML double quotes.

```sh
npm run rawfeed ai status
npm run rawfeed ai -a codex -lm
npm run rawfeed -- blog:translate -a codex --lang pt-br --dry-run
npm run rawfeed -- blog:translate -a codex --lang pt-br
npm run rawfeed -- translate -a claude --only posts,pages --update
npm run rawfeed -- translate --install-skill
```

`ai status` shows which agents (`claude`, `codex`, `opencode`) are installed, whether they are logged in, and their default model. `ai -a <agent> -lm` lists the models of an agent, for use with `-m`.

The translation commands are `translate`, `blog:translate`, `page:translate`, `pixel:translate`, and `config:translate`. They accept:

| Option | Meaning |
| --- | --- |
| `-a, --agent <agent>` | `claude`, `codex`, or `opencode`. Required, except with `--dry-run` |
| `-l, --lang <code>` | One target language (default: every secondary language) |
| `-m, --model <model>` | Model of the agent (default: the agent's default, shown by `ai status`) |
| `-e, --effort <level>` | `low`, `medium`, or `high` (default: `medium`). OpenCode does not use it |
| `-i, --ignore <patterns>` | Comma-separated paths or file names to skip |
| `-u, --update` | Translate again the files whose source changed |
| `-n, --dry-run` | Print the report only; no agent is run |
| `-y, --yes` | Do not ask before translating |
| `--only <kinds>` | Only with `translate`: `posts,pages,pixels,data` |

Agents must be installed and authenticated locally. The commands first print a report of the files that are missing, untranslated copies, outdated, up to date, or translated by hand (kept as they are). Missing files and untranslated copies are translated; outdated files are translated only with `--update`. Then the command asks before it translates. Translations go to `_posts/<code>/`, `_pages/<code>/`, `_pixels/<code>/`, and `_config/screen/<code>/`.

Each translation records a hash of its source: a `rawfeed_source` key in the front matter, or a `// rawfeed_source:` comment line at the top of each `_config/screen/` file. A change to the source makes the translation outdated. When a source file has no `ref`, the command adds one to its front matter, so the translations can be linked to it.

The command checks each answer before it writes the file. The front matter layout and date, the code blocks, and the Liquid tags must match the source; a file that does not match is skipped and reported. A `_config/screen/` answer must be literal data only; an answer that contains code is rejected and nothing is written.

`translate --install-skill` copies the translation instructions (the `rawfeed-translate` skill) to `.claude/skills/` for Claude Code and OpenCode, and to `.agents/skills/` for Codex and OpenCode.

If the agent's usage quota is spent, the command stops, leaves the remaining files untranslated, and exits with status 2. Run it again later to continue. A login problem also stops the command, with status 1. Other failures skip the file and exit with status 1.

## Update the theme

Run `npm run update` from the site root to install the latest stable GitHub release. The updater compares the release with your installed version and local files. It updates project runtime files and configuration, while excluding documentation and test files. For configuration files, it adds newly introduced keys while preserving your existing values and keys you removed. Code changes are merged when possible. A conflict in a managed project file stops the update and reports the conflict.

Fresh Astro 1.0.0 and 1.0.1 installations automatically repair the original updater. If an existing site from either version has that updater, run the installer from the site directory to repair it:

```sh
sh -c "$(curl -fsSL https://rawfeed.github.io/install/rawfeed-astro.sh)" -- --repair-updater
```

The site path is optional; when omitted, the current directory is used. The repair is idempotent. It validates the site version and original updater contents, and refuses to change a customized or unsupported updater. After repairing, preview the update and then apply it:

```sh
npm run update -- --dry-run
npm run update
```

Preview the file changes without applying them with `npm run update -- --dry-run`. The updater keeps a backup under `tmp/rawfeed-update-backup-*`, including a `changes.json` manifest of changed paths. Run `npm run build` and `npm test` afterward to check the site.

If an older updater stops on a conflict in `docs/` or `tests/`, extract the corrected release into a separate directory, install its dependencies there, and run its updater against the existing site. Pass `--base` only when the installed-version archive is unavailable, using a pristine copy of that version:

```sh
cd /path/to/latest-release
npm ci
node scripts/commands/update.mjs --project /path/to/site --base /path/to/clean-installed-version
```

The `--base` directory must be a pristine copy of the site's installed version. Git must be installed for merging concurrent code edits. The site and release directories must have their matching project name and version in `package.json`.
