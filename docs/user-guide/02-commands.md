# Commands

Run project commands with `npm run <command>`. Pass options through npm with `--`, for example `npm run list:posts -- --tag=astro`.

## Development and maintenance

| Command | Purpose |
| --- | --- |
| `dev`, `serve` | Start the development server |
| `build`, `preview` | Build or preview the production site |
| `help`, `version` | Show command help or version |
| `new [path] [--force]` | Create an independent site copy |
| `clean:cache`, `clean:all` | Remove caches or caches and build output |
| `minify` | Minify HTML, JavaScript, and images in `dist/` |
| `backup [-d dir] [-a path]` | Create a ZIP backup |
| `doctor [path]` | Check site configuration and internal links |
| `headers [options]` | Generate Netlify, Cloudflare, nginx, or Caddy headers |

## Content and sections

- `create:draft`, `create:page`, `create:pixel` create content interactively.
- `post:draft` moves a selected draft into `_posts/`.
- `list:posts` accepts `--tag`, `--date`, and `--lang`.
- `restore:contact`, `restore:donate`, `restore:licenses`, `restore:resume` restore example pages.
- `home:about`, `home:blog`, `blog:enable`, `blog:disable`, `pixels:enable`, `pixels:disable` switch site sections.
- `lang:add CODE`, `lang:rm CODE` prepare or remove a language.

Set `date=YYYY-MM-DD` before a content command to choose its date.

## AI translations

```sh
npm run ai:status
npm run ai:models -- -a codex
npm run blog:translate -- -a codex --lang pt-br --dry-run
npm run blog:translate -- -a codex --lang pt-br
npm run translate -- -a claude --only posts,pages --update
```

Agents must be installed and authenticated locally. `--dry-run` lists files without invoking an agent. Use `--ignore` for paths, `--model` to select a model, and `--effort low|medium|high` when supported. Translation markers let Rawfeed detect source changes.
