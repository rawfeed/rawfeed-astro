import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createInterface } from "node:readline/promises";
import YAML from "yaml";
import matter from "gray-matter";
import { headers, doctor, minify } from "./maintenance.mjs";
import { translate, models, status } from "./translate.mjs";

const [command = "help", ...args] = process.argv.slice(2);
const read = (f) => fs.readFileSync(f, "utf8");
const write = (f, value) => {
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, value);
};
const pkg = JSON.parse(read("package.json"));
const language = YAML.parse(read("_data/generic.yml")).layout?.language || {};
const codeOf = (v) => (v.code || v).toLowerCase();
const codes = (language.available || []).map(codeOf);
const primary = codeOf(language.default || "en-us");
function option(name) {
  const match = args.find((arg) => arg.startsWith(name + "="));
  return match
    ? match.slice(name.length + 1)
    : args.includes(name)
      ? args[args.indexOf(name) + 1]
      : undefined;
}
const lang = option("--lang") || primary;
let terminal;
async function ask(prompt) {
  terminal ??= createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return (await terminal.question(prompt)).trim();
}
const confirmed = async (prompt) =>
  args.includes("-y") ||
  args.includes("--yes") ||
  /^y(es)?$/i.test(await ask(prompt + " [y/N] "));
function run(program, argv) {
  const result = spawnSync(program, argv, { stdio: "inherit" });
  if (result.error || result.status !== 0)
    throw Error(result.error?.message || program + " failed");
}
function editYaml(file, changes, front = false) {
  const source = read(file);
  const header = front && /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(source);
  const doc = YAML.parseDocument(front ? header[1] : source);
  for (const [key, value] of changes) doc.setIn(key, value);
  if (!front && file === "_config.yml") fs.copyFileSync(file, file + ".bak");
  write(
    file,
    front
      ? "---\n" + doc.toString() + "---\n" + source.slice(header[0].length)
      : doc.toString(),
  );
}
const folder = (dir) => path.join(dir, lang === primary ? "" : lang);
const markdownFiles = (dir) =>
  fs.existsSync(dir)
    ? fs
        .readdirSync(dir)
        .filter((f) => f.endsWith(".md"))
        .sort()
    : [];
async function content(kind) {
  const title = await ask("Title: ");
  const slug = title
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Mark}/gu, "")
    .replace(/[^\p{L}\d]+/gu, "-")
    .replace(/^-|-$/g, "");
  if (!slug) throw Error("Title required");
  const localTime = new Date(Date.now() - 3 * 3600000).toISOString();
  const date = process.env.date || localTime.slice(0, 10);
  if (!/^\d{4}-\d\d-\d\d$/.test(date) || !Number.isFinite(Date.parse(date)))
    throw Error("Invalid date");
  const dir = { draft: "_drafts", pixel: "_pixels", page: "_pages" }[kind];
  const file = path.join(
    folder(dir),
    (kind === "page" ? "" : date + "-") + slug + ".md",
  );
  if (fs.existsSync(file) && !(await confirmed("Overwrite " + file + "?")))
    return;
  const data = {
    layout: { draft: "blog/post", pixel: "pixels/post", page: "page" }[kind],
    title,
    date:
      date +
      " " +
      (process.env.date ? "00:00:00" : localTime.slice(11, 19)) +
      " -0300",
    description: "Description of your post",
    author: null,
  };
  if (kind === "page")
    Object.assign(data, {
      permalink: "/" + slug + "/",
      published: false,
      in_menu: true,
      order: null,
      emoji: "😃",
      update_date: null,
      toc: { enable: false },
    });
  if (kind === "pixel")
    Object.assign(data, {
      image: { path: null, caption: null, width: "100%" },
      toc: { enable: false },
    });
  if (kind === "draft")
    Object.assign(data, {
      comments: false,
      toc: { enable: true },
      update_date: null,
      categories: [],
      tags: ["tag1", "tag2"],
    });
  if (option("--ref")) data.ref = option("--ref");
  write(file, "---\n" + YAML.stringify(data) + "---\n");
  console.log(file);
}
async function main() {
  if (lang !== primary && !codes.includes(lang))
    throw Error("Unknown language: " + lang);
  if (["help", "--help", "-h"].includes(command))
    return console.log(Object.keys(pkg.scripts).join("\n"));
  if (["version", "-v", "--version"].includes(command))
    return console.log("rawfeed " + pkg.version);
  if (["create:page", "create:draft", "create:pixel"].includes(command))
    return content(command.split(":")[1]);
  if (command === "list:posts") {
    const dir = folder("_posts");
    for (const file of markdownFiles(dir).reverse()) {
      const { data } = matter(read(path.join(dir, file)));
      if (
        option("--tag") &&
        !data.tags?.some(
          (tag) => String(tag).toLowerCase() === option("--tag").toLowerCase(),
        )
      )
        continue;
      if (option("--date") && !file.startsWith(option("--date"))) continue;
      console.log(
        file.slice(0, 10),
        data.published !== false,
        data.title,
        (data.tags || []).join(", "),
      );
    }
    return;
  }
  if (command === "post:draft") {
    const files = markdownFiles(folder("_drafts"));
    if (!files.length) return console.log("No drafts.");
    files.forEach((f, i) => console.log(i + 1, f));
    console.log(files.length + 1, "Move all", files.length + 2, "Cancel");
    const choice = Number(await ask("Selection: "));
    for (const f of choice === files.length + 1
      ? files
      : [files[choice - 1]].filter(Boolean)) {
      const dest = path.join(folder("_posts"), f);
      if (fs.existsSync(dest)) {
        console.warn("Skipping existing", dest);
        continue;
      }
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.renameSync(path.join(folder("_drafts"), f), dest);
    }
    return;
  }
  if (/^restore:(resume|donate|licenses|contact)$/.test(command)) {
    const name = command.split(":")[1] + ".md",
      dest = path.join(folder("_pages"), name);
    if (!fs.existsSync(dest) || (await confirmed("Restore " + dest + "?"))) {
      write(dest, read("scripts/templates/" + name));
      editYaml(dest, [[["published"], false]], true);
    }
    return;
  }
  if (/^home:(about|blog)$/.test(command))
    return editYaml(
      "index.md",
      [[["layout"], command === "home:blog" ? "blog/index" : "home"]],
      true,
    );
  if (/^(blog|pixels):(enable|disable)$/.test(command)) {
    const [section, action] = command.split(":"),
      enabled = action === "enable";
    const edits = [[["published"], enabled]];
    const config = YAML.parse(read("_config.yml"));
    const index = config.defaults.findIndex(
      (d) => d.scope.type === (section === "blog" ? "posts" : "pixels"),
    );
    const updates = [[["defaults", index, "values", "published"], enabled]];
    if (section === "blog") {
      edits.push([["pagination", "enabled"], enabled]);
      updates.push([["pagination", "enabled"], enabled]);
      editYaml("blog/tags/index.md", [[["published"], enabled]], true);
    }
    editYaml(section + "/index.md", edits, true);
    return editYaml("_config.yml", updates);
  }
  if (/^lang:(add|rm|remove)$/.test(command)) {
    const code = args[0]?.toLowerCase();
    if (
      !code ||
      !/^[a-z]{2,3}(-[a-z0-9]{2,8})*$/.test(code) ||
      code === primary
    )
      throw Error("Expected a secondary language code");
    const add = command === "lang:add";
    if (
      !add &&
      (!codes.includes(code) ||
        !(await confirmed("Remove " + code + " and its content?")))
    )
      return;
    for (const dir of [
      "_posts",
      "_pages",
      "_pixels",
      "_drafts",
      "_data/screen",
    ]) {
      const dest = path.join(dir, code);
      if (!add) fs.rmSync(dest, { recursive: true, force: true });
      else {
        fs.mkdirSync(dest, { recursive: true });
        if (dir === "_pages" || dir === "_data/screen")
          for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
            if (f.isFile() && !fs.existsSync(path.join(dest, f.name)))
              fs.copyFileSync(path.join(dir, f.name), path.join(dest, f.name));
          }
      }
    }
    if (add)
      for (const file of [
        "index.md",
        "blog/index.md",
        "blog/tags/index.md",
        "pixels/index.md",
      ]) {
        const dest = path.join("_pages", code, file);
        if (!fs.existsSync(dest)) write(dest, read(file));
      }
    const values = (language.available || [primary]).filter(
      (v) => codeOf(v) !== code,
    );
    if (add) values.push(code);
    return editYaml("_data/generic.yml", [
      [["layout", "language", "available"], values],
    ]);
  }
  if (command === "ai:status") return status();
  if (
    ["-a", "--agent"].includes(command) &&
    !args.some((a) => ["-lm", "--list-models"].includes(a))
  )
    throw Error("Expected --list-models");
  if (command === "ai:models" || ["-a", "--agent"].includes(command))
    return models(
      command === "ai:models" ? option("-a") || option("--agent") : args[0],
    );
  if (/^(translate|(blog|page|pixel|config):translate)$/.test(command))
    return translate({ command, args, option, codes, primary, confirmed });
  if (command === "build" || command === "serve") {
    const serve = command === "serve";
    const options = args
      .filter((arg) => !["--drafts", "--livereload", "--verbose"].includes(arg))
      .map((arg) => (arg === "--destination" ? "--outDir" : arg));
    if (serve && !args.includes("--port")) options.push("--port", "4000");
    run("node", [
      "node_modules/astro/bin/astro.mjs",
      serve ? "dev" : "build",
      ...options,
    ]);
    if (!serve && !args.includes("--help"))
      await minify(option("--destination") || option("--outDir") || "dist");
    return;
  }
  if (command === "headers") return headers(args, option);
  if (command === "doctor") return doctor(args[0]);
  if (command === "minify") return minify();
  if (command === "install") return run("npm", ["install"]);
  if (
    command === "clean" &&
    args.some((a) => ["--cache", "--all"].includes(a))
  ) {
    for (const dir of [".astro", "node_modules/.vite", "dist"])
      fs.rmSync(dir, { recursive: true, force: true });
    return;
  }
  if (command === "backup") {
    const dest = path.resolve(option("-d") || option("--destination") || "tmp");
    fs.mkdirSync(dest, { recursive: true });
    return run("zip", [
      "-qr",
      path.join(dest, "backup-" + Date.now() + ".zip"),
      ...fs
        .readdirSync(".")
        .filter(
          (f) =>
            [
              "src",
              "scripts",
              "assets",
              "pub",
              ".vscode",
              "_posts",
              "_drafts",
              "_pages",
              "_pixels",
              "_data",
              "_sass",
              "_includes",
              "_layouts",
              "blog",
              "pixels",
              "_config.yml",
              "index.md",
              "404.html",
              "robots.txt",
              "CNAME",
              "package.json",
              "package-lock.json",
              "astro.config.mjs",
            ].includes(f) || /\.(sh|py|rb|bat|ps1)$|^google.*\.html$/.test(f),
        ),
      ...args.flatMap((v, i) =>
        v === "-a" || v === "--append" ? [args[i + 1]] : [],
      ),
    ]);
  }
  if (command === "new") {
    const target = path.resolve(
      args.find((a) => !a.startsWith("-")) || "my-site",
    );
    if (target === process.cwd() || process.cwd().startsWith(target + path.sep))
      throw Error("Choose a separate site directory");
    const entries = fs
      .readdirSync(".")
      .filter(
        (f) =>
          !["node_modules", "dist", ".git", ".astro", "tmp", "headers"].includes(f) &&
          !target.startsWith(path.resolve(f) + path.sep) &&
          target !== path.resolve(f),
      );
    if (
      fs.existsSync(target) &&
      fs.readdirSync(target).length &&
      !args.includes("--force")
    )
      throw Error("Directory is not empty");
    fs.mkdirSync(target, { recursive: true });
    const backup = path.join(target, "rawfeed-backup-" + Date.now());
    for (const f of entries) {
      const dest = path.join(target, f);
      if (fs.existsSync(dest)) {
        fs.mkdirSync(backup, { recursive: true });
        fs.renameSync(dest, path.join(backup, f));
      }
      fs.cpSync(f, dest, { recursive: true });
    }
    return;
  }
  throw Error("Unknown command or missing argument: " + command);
}
try {
  await main();
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  terminal?.close();
}
