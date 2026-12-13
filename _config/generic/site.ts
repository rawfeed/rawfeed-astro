// Site identity, addresses, feeds and lists.
import type { SiteConfig } from '../types.ts';

export const siteConfig: SiteConfig = {
  // [ important!!! ] the base hostname and protocol of your site, e.g. "https://example.com"
  url: '',
  // the subpath of your site, e.g. "/blog"
  base: '',
  trailingSlash: 'ignore',

  title: 'rawfeed',
  author: 'William C. Canin',

  // Social sharing (Open Graph / Twitter card). `image` is the default picture when a page has no
  // `image:` in its front matter, e.g. "/assets/images/social.png" (1200x630 works well).
  // Empty: no image.
  seo: { image: '' },

  // Extra feeds (all off by default). The site-wide Atom feed at `path` is always there.
  feeds: {
    path: '/feed.xml',
    json: false, // true: /feed.json (JSON Feed 1.1); the other feeds below also get a .json version
    tags: false, // true: one feed per tag, /feed/tags/<tag>.xml
    languages: false, // true: one feed per language, /feed/<lang>.xml (two or more languages)
    full_content: false, // true: the full text of each post. false: only a short summary
    limit: 20, // posts per feed
  },

  // ---------- CAUTION!!! Change these only if you REALLY know what you are doing. ----------
  // blog:enable/disable and pixels:enable/disable write to _config/state.json, not here.
  permalinks: { posts: '/blog/:title/', pixels: '/pixels/:title/' },
  // One page per tag.
  tags: { enabled: true, layout: 'blog/posts_by_tag', permalink: '/blog/tags/:name/' },
  pixels: { output: true },
  pagination: {
    sort_field: 'date',
    sort_reverse: true,
    per_page: 50,
    permalink: '/page/:num/',
    title: ':title - Page :num',
    locale: '',
    limit: 0,
  },
};
