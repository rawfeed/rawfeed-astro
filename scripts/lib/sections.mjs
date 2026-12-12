// home:*, blog:* and pixels:*.
import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";
import { fail, ok, read } from "./ui.mjs";
import { editYaml } from "./project.mjs";

export function home(layout) {
  editYaml("index.md", [[["layout"], layout]], { front: true });
  ok(
    `Home page changed to '${layout === "home" ? "about" : "blog"}' successfully!`,
  );
}

// The section page at the root and its copies in the language folders, so turning
// a section off also hides it in every language.
function sectionPages(page) {
  const copies = fs.existsSync("_pages")
    ? fs
        .readdirSync("_pages", { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => path.join("_pages", entry.name, page))
        .filter((file) => fs.existsSync(file))
        .sort()
    : [];
  return [{ file: page }, ...copies.map((file) => ({ file, optional: true }))];
}
function editSection(page, changes) {
  for (const { file, optional } of sectionPages(page))
    editYaml(file, changes, { front: true, optional });
}

export function toggle(section, enabled) {
  const type = section === "blog" ? "posts" : "pixels";
  const config = YAML.parse(read("_config.yml"));
  const index = (config.defaults || []).findIndex((d) => d.scope?.type === type);
  if (index < 0)
    fail(`Could not change the defaults of ${type} in _config.yml: not found`);
  const page = [[["published"], enabled]];
  const updates = [[["defaults", index, "values", "published"], enabled]];
  if (section === "blog") {
    page.push([["pagination", "enabled"], enabled]);
    updates.push([["pagination", "enabled"], enabled]);
    editSection("blog/tags/index.md", [[["published"], enabled]]);
  }
  editSection(section + "/index.md", page);
  editYaml("_config.yml", updates);
  ok(
    `${section === "blog" ? "Blog" : "Pixels"} ${enabled ? "enabled" : "disabled"} successfully!`,
  );
}
