# Writing content

The project reads the rawfeed-astro content structure directly.

| Content | Directory |
| --- | --- |
| Home page | `index.md` |
| Published posts | `_posts/YYYY-MM-DD-slug.md` |
| Drafts | `_drafts/` |
| Pages | `_pages/` |
| Pixels | `_pixels/` |
| Interface data | `_data/screen/` |
| General settings | `_data/generic.yml` |

Markdown files use YAML front matter. Posts need a date prefix in their filename. Set `published: false` to hide a page. Connect translations by giving their front matter the same `ref` value. Additional language content lives in folders such as `_posts/pt-br/`.

Markdown supports code blocks and rawfeed-astro helpers in `_includes/markdown/`. Example content is available in `_pages/any-page.md` and the sample posts.
