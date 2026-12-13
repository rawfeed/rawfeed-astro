import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { language, siteConfig, state } from "../_config/index.ts";
import { data, sass } from "./lib/config/load.mjs";
import { files, read } from "./lib/content/files.mjs";
import { load } from "./lib/content/load.mjs";
import { codes, defaultLang, languages, prefix } from "./lib/i18n/languages.mjs";
import { base, relative, absolute, slug } from "./lib/routing/urls.mjs";
import { escape } from "./lib/rendering/highlight.mjs";
import { markdown } from "./lib/rendering/markdown.mjs";
import { createLiquidEngine } from "./lib/rendering/liquid.mjs";

export { files };
export { localizedDate } from "./lib/i18n/dates.mjs";
export { highlightBlock } from "./lib/rendering/highlight.mjs";

export const tagUrl = (name, lang) =>
  relative(
    prefix(lang || defaultLang) +
      siteConfig.tags.permalink.replace(":name", name),
  );
export function readingTime(value, lang) {
  const settings =
    site.rawfeed_i18n.screen[lang]?.blog?.blog?.post?.reading_time || {};
  const words = String(value ?? "").trim().split(/\s+/).length;
  const minutes = Math.floor(words / (settings.words_per_minute || 180));
  const messages = settings.message || ["Read this post in", "Read this post in less than"];
  const units = settings.minutes_label || ["minute", "minutes"];
  return [messages[minutes ? 0 : 1], minutes || 1, units[minutes > 1 ? 1 : 0]].join(" ");
}
const engine = createLiquidEngine({ tagUrl, readingTime });

function merge(base, overrides) {
  const result = { ...base };
  for (const [key, value] of Object.entries(overrides || {})) {
    result[key] =
      value && typeof value === "object" && !Array.isArray(value)
        ? merge(result[key], value)
        : value;
  }
  return result;
}
const screenOverride = (code) =>
  code === defaultLang ? {} : data.screen?.[code];
const sectionFiles = {
  home: "index.md",
  blog: "blog/index.md",
  tags: "blog/tags/index.md",
  pixels: "pixels/index.md",
  archive: "_pages/archive.md",
};
function sectionPath(code, key, fallback) {
  const file = sectionFiles[key];
  const local = path.join("_pages", code, file.replace(/^_pages\//, ""));
  const selected = code !== defaultLang && fs.existsSync(local) ? local : file;
  const url = fs.existsSync(selected)
    ? matter(read(selected)).data.permalink || fallback
    : fallback;
  return prefix(code) && url.startsWith(prefix(code) + "/")
    ? url
    : prefix(code) + url;
}
const paths = Object.fromEntries(
  codes.map((code) => [
    code,
    Object.fromEntries(
      Object.entries({
        home: "/",
        blog: "/blog/",
        tags: "/blog/tags/",
        pixels: "/pixels/",
        archive: "/archive/",
      }).map(([key, value]) => [key, sectionPath(code, key, value)]),
    ),
  ]),
);
const groups = (items) =>
  Object.fromEntries(
    [...new Set(items.flatMap((item) => item.tags || []))].map((tag) => [
      tag,
      items.filter((item) => item.tags?.includes(tag)),
    ]),
  );

const postsEnabled = state.blog.published !== false;
const pixelsEnabled =
  siteConfig.pixels.output !== false && state.pixels.published !== false;
const loadDirectory = (dir, type) =>
  files(dir)
    .filter((file) => /\.(md|markdown|html)$/.test(file))
    .map((file) => load(file, type))
    .filter(
      (page) => page.published !== false && codes.includes(page.lang_code),
    );
const newest = (a, b) => new Date(b.date) - new Date(a.date);
const posts = postsEnabled
  ? [
      ...loadDirectory("_posts", "posts"),
      ...(import.meta.env?.DEV ? loadDirectory("_drafts", "posts") : []),
    ].sort(newest)
  : [];
const pixels = pixelsEnabled
  ? loadDirectory("_pixels", "pixels").sort(newest)
  : [];
const roots = [
  "index.md",
  "blog/index.md",
  "blog/tags/index.md",
  "pixels/index.md",
];
const pages = [
  ...roots.map((file) => load(file)),
  ...loadDirectory("_pages"),
].filter((page) => page.published !== false &&
  (postsEnabled || !["blog/index", "blog/tags", "blog/archive"].includes(page.layout)) &&
  (pixelsEnabled || page.layout !== "pixels/index"));
for (const code of codes.filter((code) => code !== defaultLang)) {
  for (const page of pages.filter(item=>item.lang_code===defaultLang && (roots.includes(item.path) || item.i18n===true))) {
    const localFile = path.join('_pages',code,page.path.replace(/^_pages\//,''));
    if (!fs.existsSync(localFile) && !pages.some(item=>item.url===prefix(code)+page.url)) {
      pages.push({ ...page, url: prefix(code) + page.url, lang_code: code });
    }
  }
}
const categories = Object.fromEntries(
  [...new Set(posts.flatMap((post) => post.categories))].map((name) => [
    name,
    posts.filter((post) => post.categories.includes(name)),
  ]),
);
// Files in pub/ that Jekyll would publish: no names starting with "." or "_" at any depth.
export const publicFiles = files("pub").filter(
  (file) => !file.split("/").some((part) => /^[._]/.test(part)),
);
export const site = {
  url: siteConfig.url,
  baseurl: siteConfig.base,
  feed: { path: siteConfig.feeds.path },
  sass,
  pagination: { ...siteConfig.pagination, enabled: state.blog.pagination },
  published: { posts: state.blog.published, pixels: state.pixels.published },
  time: new Date(),
  data,
  pages,
  posts,
  pixels,
  tags: groups(posts),
  categories,
  static_files: [...files("assets"), ...publicFiles].map((file) => ({ path: "/" + file })),
  rawfeed_lang: { bcp47: Intl.getCanonicalLocales(defaultLang)[0] },
  rawfeed_i18n: {
    default: defaultLang,
    paths,
    tags: Object.fromEntries(
      codes.map((code) => [
        code,
        Object.entries(
          groups(posts.filter((post) => post.lang_code === code)),
        ).sort(([a], [b]) => a.localeCompare(b)),
      ]),
    ),
    langs: [...languages.values()],
    generic: Object.fromEntries(
      codes.map((code) => [
        code,
        merge(data.generic, screenOverride(code)?.generic),
      ]),
    ),
    screen: Object.fromEntries(
      codes.map((code) => [code, merge(data.screen, screenOverride(code))]),
    ),
  },
};

const routes = [...pages, ...posts, ...pixels];
for (const page of routes) {
  const key =
    page.ref ||
    (pages.includes(page)
      ? page.url.slice(prefix(page.lang_code).length)
      : undefined);
  if (key)
    page.translations = Object.fromEntries(
      routes
        .filter((candidate) =>
          candidate.ref
            ? candidate.ref === key
            : pages.includes(candidate) &&
              candidate.url.slice(prefix(candidate.lang_code).length) === key,
        )
        .map((candidate) => [candidate.lang_code, candidate.url]),
    );
}
for (const code of codes) {
  const local = posts.filter((post) => post.lang_code === code);
  if (postsEnabled && siteConfig.tags.enabled)
    for (const [tag, tagged] of Object.entries(groups(local))) {
      routes.push({
        layout: siteConfig.tags.layout,
        title: tag,
        tag,
        posts: tagged,
        lang_code: code,
        url:
          prefix(code) +
          siteConfig.tags.permalink.replace(":name", slug(tag)),
      });
    }
  // One page per category, under the categories page (layout blog/archive, archive_by: category).
  const categoriesPage = pages.find(
    (page) => page.layout === "blog/archive" && page.archive_by === "category" && page.lang_code === code,
  );
  if (postsEnabled && categoriesPage) {
    const langCodes = codes.map((item) => item.toLowerCase());
    const names = [...new Set(local.flatMap((post) => post.categories))]
      .filter((name) => !langCodes.includes(String(name).toLowerCase()));
    for (const name of names)
      routes.push({
        layout: "blog/posts_by_category",
        title: name,
        category: name,
        posts: local
          .filter((post) => post.categories.includes(name))
          .sort((a, b) => new Date(b.date) - new Date(a.date)),
        lang_code: code,
        url: categoriesPage.url.replace(/\/?$/, "/") + slug(name) + "/",
      });
  }
  for (const page of pages.filter(
    (page) => page.layout === "blog/index" && page.lang_code === code,
  )) {
    const pagination = { ...site.pagination, ...page.pagination };
    const field = pagination.sort_field || "date";
    local.sort((a, b) => {
      const order =
        field === "date"
          ? new Date(a.date) - new Date(b.date)
          : String(a[field] ?? "").localeCompare(
              String(b[field] ?? ""),
              pagination.locale || undefined,
              { numeric: true },
            );
      return pagination.sort_reverse === false ? order : -order;
    });
    const perPage = Math.max(1, Number(pagination.per_page) || 50);
    const total =
      site.pagination.enabled && page.pagination?.enabled
        ? Math.min(
            Number(pagination.limit) || Infinity,
            Math.max(1, Math.ceil(local.length / perPage)),
          )
        : 1;
    const url = (number) =>
      number === 1
        ? page.url
        : page.url.replace(/\/$/, "") +
          "/" +
          (pagination.permalink || "/page/:num/")
            .replace(/^\//, "")
            .replace(":num", number);
    for (let number = 1; number <= total; number++) {
      const paginator = {
        page: number,
        total_pages: total,
        total_posts: local.length,
        posts: local.slice((number - 1) * perPage, number * perPage),
        previous_page: number > 1 ? number - 1 : null,
        previous_page_path: number > 1 ? url(number - 1) : null,
        next_page: number < total ? number + 1 : null,
        next_page_path: number < total ? url(number + 1) : null,
      };
      if (number === 1) page.paginator = paginator;
      else
        routes.push({
          ...page,
          title: (pagination.title || ":title - Page :num")
            .replace(":title", page.title || "")
            .replace(":num", number),
          url: url(number),
          paginator,
        });
    }
  }
}
if (fs.existsSync("pub")) {
  const directories = new Set(["pub"]);
  for (const file of publicFiles) {
    for (let dir = path.dirname(file); dir !== "."; dir = path.dirname(dir))
      directories.add(dir);
  }
  for (const dir of directories) {
    const contents =
      dir === "pub"
        ? []
        : [{ type: "parent", name: "..", url: "/" + path.dirname(dir) + "/" }];
    for (const folder of directories) {
      if (path.dirname(folder) === dir)
        contents.push({
          type: "directory",
          name: path.basename(folder),
          url: "/" + folder + "/",
        });
    }
    for (const file of publicFiles) {
      if (path.dirname(file) === dir) {
        const stat = fs.statSync(file);
        contents.push({
          type: "file",
          name: path.basename(file),
          url: "/" + file,
          size: stat.size,
          date: stat.mtime,
        });
      }
    }
    const url = "/" + dir + "/";
    routes.push({
      layout: "pub",
      url,
      permalink: url,
      directory_contents: contents,
      lang_code: defaultLang,
    });
  }
}
export { routes, relative, absolute, escape, load, slug, markdown };
export async function liquid(source, page, content = "", locals = {}) {
  const contextSite =
    codes.length > 1 ? site : { ...site, rawfeed_i18n: undefined };
  return engine.parseAndRender(source, {
    ...locals,
    site: contextSite,
    page,
    content,
    paginator: page.paginator,
    jekyll: {
      environment: import.meta.env?.DEV ? "development" : "production",
    },
  });
}
async function renderContent(page) {
  const body = await liquid(page.source || "", page);
  return page.path?.endsWith(".html") ? body : markdown(body);
}

let renderedPosts;
export function preparePosts() {
  renderedPosts ??= Promise.all(
    [...posts, ...pixels].map(async (post) => {
      post.content = await renderContent(post);
      post.excerpt = markdown(post.excerpt);
    }),
  );
  return renderedPosts;
}

// The rendered Markdown (and its shortcodes) of a page; SitePage.astro puts it in its layout.
export async function renderPage(page) {
  await preparePosts();
  return page.content ?? (await renderContent(page));
}
