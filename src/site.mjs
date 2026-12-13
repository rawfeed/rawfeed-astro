import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { Liquid } from "liquidjs";
import { Marked } from "marked";
import hljs from "highlight.js";
import { video } from "./video.mjs";
import {
  language, markdownConfig, services, siteConfig, state, themeConfig,
} from "../_config/index.ts";

const read = (file) => fs.readFileSync(file, "utf8");
export function files(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name);
    return entry.isDirectory() ? files(file) : [file];
  });
}

// Interface texts: _config/screen/<name>.ts, and _config/screen/<code>/<name>.ts for each other
// language. data.screen.<name> (and data.screen.<code>.<name>) is the default export of the file.
const data = { screen: {} };
const screens = import.meta.glob("../_config/screen/**/*.ts", { eager: true, import: "default" });
for (const [file, value] of Object.entries(screens)) {
  const keys = file.slice("../_config/screen/".length, -".ts".length).split("/");
  const key = keys.pop();
  keys.reduce((object, part) => (object[part] ??= {}), data.screen)[key] = value;
}
// The settings are handed to the templates in the same shape, so a language can still override
// them in _config/screen/<code>/generic.ts or head.ts.
const { title, author, seo, feeds } = siteConfig;
const { sass, colors, ...appearance } = themeConfig;
data.generic = {
  title, author, seo, feeds, ...appearance,
  content: markdownConfig,
  layout: { language, colors },
};
data.screen = { ...data.screen, head: { head: services } };
const base = siteConfig.base.replace(/\/$/, "");
const relative = (value) =>
  /^\/(?!\/)/.test(value ?? "") ? base + value : value;
const absolute = (value) =>
  /^\/(?!\/)/.test(value ?? "") ? siteConfig.url + relative(value) : value;
const slug = (value) =>
  String(value)
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Mark}/gu, "")
    .replace(/[^\p{Letter}\p{Number}]+/gu, "-")
    .replace(/^-|-$/g, "");
const escape = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
function highlight(source, language) {
  if (!language || !hljs.getLanguage(language)) return escape(source);
  const classes = {
    keyword: "k",
    built_in: "nb",
    type: "kt",
    literal: "kc",
    number: "m",
    string: "s",
    comment: "c",
    function: "nf",
    title: "nf",
    attr: "na",
    name: "nt",
    tag: "nt",
    variable: "nv",
    meta: "cp",
  };
  return hljs
    .highlight(source, { language, ignoreIllegals: true })
    .value.replace(
      /class="hljs-([a-z_]+)([^"]*)"/g,
      (_, token, extra) => 'class="' + (classes[token] || "n") + extra + '"',
    );
}
const markdownParser = new Marked({
  renderer: {
    code(token) {
      const language = (token.lang || "").split(/\s+/)[0];
      return (
        '<div class="highlighter-rouge"><div class="highlight"><pre class="highlight"><code class="language-' +
        escape(language || "plaintext") +
        '">' +
        highlight(token.text, language) +
        "</code></pre></div></div>\n"
      );
    },
    link(token) {
      return (
        '<a href="' +
        escape(relative(token.href)) +
        '"' +
        (token.title ? ' title="' + escape(token.title) + '"' : "") +
        ">" +
        this.parser.parseInline(token.tokens) +
        "</a>"
      );
    },
    image(token) {
      return (
        '<img src="' +
        escape(relative(token.href)) +
        '" alt="' +
        escape(token.text) +
        '"' +
        (token.title ? ' title="' + escape(token.title) + '"' : "") +
        ">"
      );
    },
    blockquote(token) {
      const alert = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][ \t]*\n/i.exec(
        token.text,
      );
      if (!alert || data.generic.content?.github_alerts !== true)
        return (
          "<blockquote>\n" + this.parser.parse(token.tokens) + "</blockquote>\n"
        );
      const kind = alert[1].toLowerCase();
      const color = {
        note: "info",
        tip: "success",
        important: "primary",
        warning: "warning",
        caution: "danger",
      }[kind];
      return (
        '<div class="alert alert-' +
        color +
        " markdown-alert markdown-alert-" +
        kind +
        '" role="note">' +
        '<p class="markdown-alert-title">' +
        kind[0].toUpperCase() +
        kind.slice(1) +
        "</p>" +
        markdown(token.text.slice(alert[0].length)) +
        "</div>\n"
      );
    },
    heading(token) {
      const id = slug(token.text.replace(/<[^>]*>/g, ""));
      return (
        "<h" +
        token.depth +
        ' id="' +
        escape(id) +
        '">' +
        this.parser.parseInline(token.tokens) +
        "</h" +
        token.depth +
        ">\n"
      );
    },
    paragraph(token) {
      return (
        "<p>" +
        this.parser.parseInline(token.tokens) +
        "</p>\n"
      );
    },
  },
});
// marked has no kramdown attribute syntax. A link followed by {:target="_blank"}
// (escaped or not, with or without the backslash kramdown users write) opens in a new tab.
const KRAMDOWN_TARGET =
  /(<a\b[^>]*?)>((?:(?!<\/a>)[\s\S])*)<\/a>\{:\s*target=(?:"|&quot;)\\?_blank(?:"|&quot;)\}/g;
const markdown = (value) =>
  markdownParser
    .parse(String(value ?? ""))
    .replace(KRAMDOWN_TARGET, '$1 target="_blank" rel="noopener noreferrer">$2</a>');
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
// Liquid is used by the content only (posts and pages with {% include markdown/... %} and
// {% highlight %}), the scripts in assets/js and the feeds. Pages are Astro components.
const engine = new Liquid({
  root: "src/includes",
  dynamicPartials: false,
  jekyllInclude: true,
});
for (const [name, filter] of Object.entries({
  tag_url: (name, lang) => tagUrl(name, lang),
  video: (url) => video(url, data.screen.head?.head?.csp?.["frame-src"] || []),
  relative_url: relative,
  absolute_url: absolute,
  markdownify: markdown,
  slugify: slug,
  jsonify: (value) => JSON.stringify(value) ?? "null",
  xml_escape: escape,
  normalize_whitespace: (value) =>
    String(value ?? "")
      .replace(/\s+/g, " ")
      .trim(),
  date_to_xmlschema: (value) => new Date(value).toISOString(),
  reading_time: function (value) {
    return readingTime(value, this.context.getSync(["page", "lang_code"]));
  },
  with_class: (value, className) =>
    String(value ?? "").trim()
      ? '<span class="' + escape(className) + '">' + value + "</span>"
      : value,
  group_by: (items, key) =>
    Object.entries(Object.groupBy(items || [], (item) => item[key])).map(
      ([name, items]) => ({ name, items, size: items.length }),
    ),
  group_by_exp: function (items, name, expression) {
    const evaluate = engine.parse("{{ " + expression + " }}");
    const grouped = Object.groupBy(items || [], (item) =>
      engine.renderSync(evaluate, { [name]: item }),
    );
    return Object.entries(grouped).map(([name, items]) => ({
      name,
      items,
      size: items.length,
    }));
  },
  push: (items, value) => [...(items || []), value],
}))
  engine.registerFilter(name, filter);
const dateLocales = JSON.parse(read("assets/json/datelang.json"));
export function localizedDate(value, locale = defaultLang, format) {
  if (!value) return "[datelang: no date]";
  const date = new Date(value);
  if (isNaN(date)) return "[datelang: invalid date]";
  const key =
    Object.keys(dateLocales).find(
      (key) => key.replace("_", "-").toLowerCase() === locale,
    ) ||
    Object.keys(dateLocales).find(
      (key) => key.split("_")[0] === locale.split("-")[0],
    );
  const settings = dateLocales[key] || dateLocales.en_US;
  const month = date.getUTCMonth() + 1;
  const values = {
    Y: date.getUTCFullYear(),
    m: String(month).padStart(2, "0"),
    d: String(date.getUTCDate()).padStart(2, "0"),
    b: settings.months_short[month],
    B: settings.months_full[month],
  };
  return (format || settings.format).replace(
    /%([YmdbB])/g,
    (_, token) => values[token],
  );
}
engine.registerTag("datelang", {
  parse(token) {
    const named = token.args.match(/format:(?:"([^"]+)"|'([^']+)'|(\S+))/);
    this.format = named && (named[1] || named[2] || named[3]);
    this.expression =
      token.args
        .replace(named?.[0] || /$^/, "")
        .trim()
        .replace(/^date:/, "") || "page.date";
  },
  *render(context) {
    const value = yield this.liquid.evalValue(this.expression, context);
    return localizedDate(value, context.getSync(["page", "lang_code"]), this.format);
  },
});
engine.registerTag("highlight", {
  parse(token, tokens) {
    this.language = token.args.split(" ")[0];
    this.lineNumbers = /\blinenos\b/.test(token.args);
    this.markedLines =
      token.args
        .match(/mark_lines="([^"]+)"/)?.[1]
        .split(/\s+/)
        .map(Number) || [];
    this.code = "";
    while (tokens.length) {
      const next = tokens.shift();
      if (next.name === "endhighlight") return;
      this.code += next.getText();
    }
    throw new Error("Missing endhighlight");
  },
  render() {
    return highlightBlock(this.code, this.language, this.lineNumbers, this.markedLines);
  },
});

export function highlightBlock(code, language, lineNumbers, marked = []) {
  // Blank lines around the block are not code and get no number.
  const lines = code.replace(/^(\s*\n)+|\s+$/g, "").split("\n");
  const body_ = lines
    .map((line, index) =>
      marked.includes(index + 1)
        ? "<mark>" + highlight(line, language) + "</mark>"
        : highlight(line, language),
    )
    .join("\n");
  const numbers = lines.map((_, index) => index + 1).join("\n");
  const body = lineNumbers
    ? '<table class="rouge-table"><tbody><tr><td class="rouge-gutter"><pre class="lineno">' +
      numbers +
      '</pre></td><td class="code"><pre>' +
      body_ +
      "</pre></td></tr></tbody></table>"
    : "<pre><code>" + body_ + "</code></pre>";
  // The block goes through Markdown, where a blank line would end the HTML and turn the rest
  // of the code into text. Written as entities, the line breaks stay inside the block.
  return (
    '<figure class="highlight language-' +
    escape(language) +
    '">' +
    body +
    "</figure>"
  ).replaceAll("\n", "&#10;");
}

const defaultLang = (language.default || "en-US").toLowerCase();
const languages = new Map();
for (const item of [defaultLang, ...(language.available || [])]) {
  const code = (typeof item === "string" ? item : item.code).toLowerCase();
  const bcp47 = Intl.getCanonicalLocales(code)[0];
  const names = new Intl.DisplayNames([bcp47], { type: "language" });
  const label = item.name || names.of(bcp47);
  languages.set(code, { code, bcp47, og: bcp47.replace("-", "_"), label });
}
const codes = [...languages.keys()];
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
const prefix = (code) => (code === defaultLang ? "" : "/" + code);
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

function load(file, collection) {
  const entry = matter(read(file));
  const filename = path.basename(file, path.extname(file));
  const titleSlug = filename.replace(/^\d{4}-\d\d-\d\d-/, "");
  const nested = file.split("/");
  const lang =
    nested.length > 2 && codes.includes(nested[1].toLowerCase())
      ? nested[1].toLowerCase()
      : defaultLang;
  // blog:disable and pixels:disable: the files of a disabled section are not published.
  const defaults =
    (collection === "posts" && file.startsWith("_posts/")) ||
    (collection === "pixels" && file.startsWith("_pixels/"))
      ? { published: (collection === "posts" ? state.blog : state.pixels).published }
      : {};
  const pattern =
    collection === "posts"
      ? siteConfig.permalinks.posts
      : collection === "pixels"
        ? siteConfig.permalinks.pixels
        : "/:title/";
  const dateParts = filename.match(/^(\d{4})-(\d{2})-(\d{2})/);
  const tokens = {
    title: titleSlug,
    slug: entry.data.slug || titleSlug,
    year: dateParts?.[1],
    month: dateParts?.[2],
    day: dateParts?.[3],
    categories: (entry.data.categories || []).join("/"),
  };
  const url = (entry.data.permalink || defaults.permalink || pattern)
    .replace(
      /:(title|slug|year|month|day|categories)\b/g,
      (_, key) => tokens[key] || "",
    )
    .replace(/\/{2,}/g, "/");
  return {
    tags: [],
    categories: [],
    author: data.generic.author,
    ...(collection === "posts"
      ? { layout: "blog/post" }
      : collection === "pixels"
        ? { layout: "pixels/post" }
        : {}),
    ...defaults,
    ...entry.data,
    draft: file.startsWith("_drafts/"),
    path: file,
    lang_code: lang,
    url: url.startsWith(prefix(lang) + "/") ? url : prefix(lang) + url,
    date: entry.data.date || filename.slice(0, 10),
    source: entry.content,
    excerpt: entry.content.split(/\n\s*\n/)[0],
  };
}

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
