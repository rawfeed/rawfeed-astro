// lang:add and lang:rm.
import fs from "node:fs";
import path from "node:path";
import { CLI, confirm, fail, ok, paint, warn } from "./ui.mjs";
import {
  GENERIC,
  SECTION_PAGES,
  editYaml,
  languages,
  normalizeCode,
} from "./project.mjs";

const FOLDERS = ["_posts", "_pages", "_pixels", "_drafts"];
const AVAILABLE = ["layout", "language", "available"];

function secondary(value, command, rootMessage) {
  const code = normalizeCode(value);
  if (!code)
    fail(
      `Usage: ${CLI} ${command} <code>   (for example: pt-br, en-us, es-es)`,
    );
  if (code === languages().primary) fail(code + rootMessage);
  return code;
}

function copy(source, destination) {
  if (fs.existsSync(destination))
    return warn(`[!] ${destination} already exists, kept`);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.copyFileSync(source, destination);
  ok(`:: Copied ${source} -> ${destination}`);
}
const filesIn = (dir, pattern) =>
  fs.existsSync(dir)
    ? fs
        .readdirSync(dir, { withFileTypes: true })
        .filter((f) => f.isFile() && pattern.test(f.name))
        .map((f) => f.name)
        .sort()
    : [];

export function addLanguage(value) {
  const code = secondary(
    value,
    "lang:add",
    " is the default language (layout.language.default): its files stay at the root.",
  );
  for (const dir of FOLDERS) {
    const folder = path.join(dir, code);
    if (!fs.existsSync(folder)) {
      fs.mkdirSync(folder, { recursive: true });
      ok(`:: Folder '${folder}', created!`);
    }
  }
  for (const name of filesIn("_data/screen", /\.yml$/))
    copy(
      path.join("_data/screen", name),
      path.join("_data/screen", code, name),
    );
  for (const name of filesIn("_pages", /\.(md|markdown|html)$/))
    copy(path.join("_pages", name), path.join("_pages", code, name));
  // The home, blog, tags and pixels pages, so they can be translated.
  for (const page of ["index.md", ...SECTION_PAGES])
    if (fs.existsSync(page)) copy(page, path.join("_pages", code, page));
  const { codes, available, primary } = languages();
  if (codes.includes(code) && available.length)
    ok(`[*] ${code} is already in layout.language.available`);
  else {
    const list = available.length ? available : [primary];
    editYaml(GENERIC, [[AVAILABLE, [...list, code]]]);
    ok(`[*] ${code} added to layout.language.available in ${GENERIC}`);
  }
  warn(
    `[!] Translate the copied files in _pages/${code}/ and _data/screen/${code}/.`,
  );
}

export async function removeLanguage(value, { yes }) {
  const code = secondary(
    value,
    "lang:rm",
    " is the default language (layout.language.default): its files are at the root and are not removed.",
  );
  const { others, available } = languages();
  const folders = [...FOLDERS, "_data/screen"]
    .map((dir) => path.join(dir, code))
    .filter((dir) => fs.existsSync(dir));
  const listed = others.includes(code);
  if (!folders.length && !listed)
    return ok(`[*] There is nothing of ${code} to remove.`);
  console.log("\n" + paint("bold", `This removes the language ${code}:`));
  for (const dir of folders) {
    const count = fs
      .readdirSync(dir, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile()).length;
    console.log(`  - ${dir}/ (${count} file(s))`);
  }
  if (listed)
    console.log(`  - ${code} from layout.language.available in ${GENERIC}`);
  if (!(await confirm("\nDelete these files? This cannot be undone.", yes)))
    return warn("[!] Canceled.");
  for (const dir of folders) {
    fs.rmSync(dir, { recursive: true, force: true });
    ok(`:: Removed ${dir}/`);
  }
  if (listed) {
    const kept = available.filter(
      (item) => normalizeCode(item?.code ?? item) !== code,
    );
    editYaml(GENERIC, [[AVAILABLE, kept]]);
    ok(`[*] ${code} removed from layout.language.available in ${GENERIC}`);
  }
}
