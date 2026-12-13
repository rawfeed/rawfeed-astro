import { siteConfig, state } from "../../../_config/index.ts";
import { codes } from "../i18n/languages.mjs";
import { files } from "./files.mjs";
import { load } from "./load.mjs";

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

export { loadDirectory, postsEnabled, pixelsEnabled, posts, pixels };
