import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { read } from "../content/files.mjs";
import { codes, defaultLang, prefix } from "../i18n/languages.mjs";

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
export const paths = Object.fromEntries(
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
