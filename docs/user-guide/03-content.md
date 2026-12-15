# Writing content

The project reads the rawfeed-astro content structure directly.

| Content | Directory |
| --- | --- |
| Home page | `index.md` |
| Published posts | `_posts/YYYY-MM-DD-slug.md` |
| Drafts | `_drafts/` |
| Pages | `_pages/` |
| Pixels | `_pixels/` |
| Interface data | `_config/screen/` |
| Settings | `_config/` (see [Configuration](04-configuration.md)) |

Markdown files use YAML front matter. Posts need a date prefix in their filename. Set `published: false` to hide a page. Connect translations by giving their front matter the same `ref` value. Additional language content lives in folders such as `_posts/pt-br/`.

The centered heading and introductory description on the donate page are Markdown content in `_pages/donate.md`. The donation methods and their labels remain in `_config/screen/donate.ts`.

Markdown supports code blocks and rawfeed-astro helpers in `src/includes/markdown/`. Example content is available in `_pages/any-page.md` and the sample posts.

### Videos

```liquid
{% include markdown/video title="Video" url="https://youtu.be/AaCMvEXM-HQ" %}
```

`url` accepts the address as you copy it:

- YouTube (`watch`, `youtu.be`, `shorts`, `live`, playlists and embed addresses, with the start time `t=`) uses the privacy-enhanced `youtube-nocookie.com` player. Vimeo and Dailymotion show their players too.
- Video files (`.mp4`, `.webm`, `.ogg`, `.mov`, ...), on your site or elsewhere, play in the browser's player.
- Other pages show a player only if their host is in `services.csp['frame-src']` (`_config/integrations.ts`); give the embed address of that service. Otherwise they become a link.

In production, the Content-Security-Policy in `services.csp` must allow the host: `frame-src` for players and `media-src` for video files. A language with its own `_config/screen/<code>/head.ts` needs the Vimeo and Dailymotion hosts and the `media-src` list added to it.

The `pub` link in the site navigation opens the public files index in a new browser tab. It is shown when the project has public files configured.
