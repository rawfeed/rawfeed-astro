// Facts about the site in the current folder: languages and YAML editing.
import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";
import { CLI, fail, ok, read, warn, write } from "./ui.mjs";

export const GENERIC = "_data/generic.yml";
// Pages of the theme sections. Each language has its own copy in _pages/<code>/.
export const SECTION_PAGES = [
  "blog/index.md",
  "blog/tags/index.md",
  "pixels/index.md",
];

export function requireSite() {
  if (!fs.existsSync("_config.yml"))
    fail("_config.yml not found: run this command in the folder of your site");
}

// "pt_BR", "PT-br" and "pt-br" all become "pt-br". Returns null for invalid values.
export function normalizeCode(value) {
  const code = String(value ?? "")
    .trim()
    .toLowerCase()
    .replaceAll("_", "-");
  return /^[a-z]{2,3}(-[a-z0-9]{2,8})*$/.test(code) ? code : null;
}
const codeOf = (item) => normalizeCode(item?.code ?? item);

export function languages() {
  const data = fs.existsSync(GENERIC) ? YAML.parse(read(GENERIC)) : {};
  const language = data?.layout?.language || {};
  const primary = codeOf(language.default) || "en-us";
  const available = language.available || [];
  const others = [
    ...new Set(available.map(codeOf).filter((c) => c && c !== primary)),
  ];
  const names = Object.fromEntries(
    available.map((item) => [codeOf(item), item?.name]),
  );
  return { primary, others, codes: [primary, ...others], available, names };
}

// Folder of a language: null for the default one, whose files stay at the root.
export function resolveLang(requested) {
  if (requested === undefined) return null;
  const { primary, others, codes } = languages();
  const code = normalizeCode(requested);
  if (code === primary) return null;
  if (others.includes(code)) return code;
  fail(`Unknown language "${requested}". Available: ${codes.join(", ")}`, {
    hint: `Add a language with: ${CLI} lang:add <code>`,
  });
}
export const langDir = (base, lang) => (lang ? path.join(base, lang) : base);

const FRONT_MATTER = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;
let backedUp = false;
// Sets values in a YAML file or in the front matter of a Markdown file, keeping
// comments. With optional, a file without front matter is only a warning.
export function editYaml(file, changes, { front = false, optional } = {}) {
  const source = read(file);
  const header = front && FRONT_MATTER.exec(source);
  if (front && !header) {
    if (!optional) fail(file + " has no front matter");
    return warn("[!] " + file + " has no front matter");
  }
  const doc = YAML.parseDocument(front ? header[1] : source);
  for (const [key, value] of changes) doc.setIn(key, value);
  if (file === "_config.yml" && !backedUp) {
    fs.copyFileSync(file, file + ".bak");
    backedUp = true;
  }
  write(
    file,
    front
      ? "---\n" + doc.toString() + "---\n" + source.slice(header[0].length)
      : doc.toString(),
  );
}
