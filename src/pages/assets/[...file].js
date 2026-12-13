import fs from 'node:fs';
import matter from 'gray-matter';
import * as sass from 'sass';
import { captcha } from '../../integrations.mjs';
import { files, liquid, preparePosts, site } from '../../site.mjs';

const renderable = file => /^(js\/.*\.js|json\/blog_search\.json)$/.test(file);
export function getStaticPaths() {
  const source = files('assets').map(file => file.slice(7)).filter(file => !file.endsWith('.scss'));
  const defaultLang = site.rawfeed_i18n.default;
  const paths = source.map(file => ({ params: { file }, props: { file, lang: defaultLang } }));
  for (const { code } of site.rawfeed_i18n.langs.filter(item => item.code !== defaultLang)) {
    for (const file of source.filter(renderable)) {
      const [folder, name] = file.split('/');
      paths.push({ params: { file: folder + '/' + code + '/' + name }, props: { file, lang: code } });
    }
  }
  return [...paths, { params: { file: 'css/style.css' }, props: { file: 'css/style.css' } }];
}

const types = {
  js: 'text/javascript', json: 'application/json', css: 'text/css',
  svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', woff2: 'font/woff2',
};
export async function GET({ props: { file, lang } }) {
  const headers = { 'Content-Type': types[file.split('.').pop()] || 'application/octet-stream' };
  if (file === 'css/style.css') {
    const source = matter(fs.readFileSync('assets/css/style.scss', 'utf8')).content;
    return new Response(sass.compileString(source, { loadPaths: [site.sass?.sass_dir || 'src/styles'], style: site.sass?.style === 'expanded' ? 'expanded' : 'compressed' }).css, { headers });
  }
  const bytes = fs.readFileSync('assets/' + file);
  if (!renderable(file)) return new Response(bytes, { headers });
  if (file === "json/blog_search.json") await preparePosts();
  const template = bytes.toString().replace(/^---[ \t]*\r?\n[\s\S]*?^---[ \t]*(?:\r?\n|$)/m, (header, offset) => offset === 0 ? '' : header);
  // The contact script needs the captcha settings of its language.
  const form = captcha((site.rawfeed_i18n.screen[lang] || site.data.screen).head.head);
  const locals = {
    captcha_apps_script_url: form.appsScriptUrl,
    captcha_provider: form.provider,
    captcha_type: form.type,
    captcha_site_key: form.siteKey,
    captcha_action: form.action,
  };
  return new Response(await liquid(template, { lang_code: lang }, '', locals), { headers });
}
