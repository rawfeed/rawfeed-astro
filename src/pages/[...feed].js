import fs from 'node:fs';
import { liquid, preparePosts, publicFiles, site, slug } from '../site.mjs';

export function getStaticPaths() {
  const settings = { limit: 20, ...site.data.generic.feeds };
  const formats = settings.json ? ['xml', 'json'] : ['xml'];
  const paths = [];
  function add(output, format, lang, tag) {
    paths.push({ params: { feed: output }, props: { format, page: {
      url: '/' + output, feed_lang: lang, lang_code: lang, feed_tag: tag,
      feed_limit: Math.min(1000, Math.max(1, Number(settings.limit) || 20)),
      feed_full: settings.full_content === true,
    } } });
  }
  for (const format of formats) add(format === 'xml' ? (site.feed?.path || '/feed.xml').replace(/^\//, '') : 'feed.json', format);
  const langs = site.rawfeed_i18n.langs;
  const localized = settings.languages && langs.length > 1;
  for (const lang of localized ? langs.map(item => item.code) : [undefined]) {
    const prefix = lang ? 'feed/' + lang : 'feed';
    if (lang) for (const format of formats) add(prefix + '.' + format, format, lang);
    if (!settings.tags) continue;
    const tags = new Set(site.posts.filter(post => !lang || post.lang_code === lang).flatMap(post => post.tags));
    for (const tag of tags) for (const format of formats) {
      add(prefix + '/tags/' + slug(tag) + '.' + format, format, lang, tag);
    }
  }
  return [...paths, ...publicFiles.map(file => ({ params: { feed: file }, props: { file } }))];
}

export async function GET({ props: { format, page, file } }) {
  if (file) return new Response(fs.readFileSync(file));
  await preparePosts();
  const template = format === 'json' ? 'json.json' : 'atom.xml';
  const body = await liquid(fs.readFileSync('_includes/feed/' + template, 'utf8'), page);
  const type = format === 'json' ? 'application/feed+json' : 'application/atom+xml';
  return new Response(body, { headers: { 'Content-Type': type } });
}
