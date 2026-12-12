import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import matter from "gray-matter";
import YAML from "yaml";

const agents = ["codex", "claude", "opencode"];
const read = (f) => fs.readFileSync(f, "utf8");
const hash = (text) =>
  crypto.createHash("sha256").update(text).digest("hex").slice(0, 12);
function execute(agent, argv, input, cwd) {
  if (!agents.includes(agent)) throw Error("Choose claude, codex or opencode");
  const result = spawnSync(agent, argv, {
    input,
    cwd,
    encoding: "utf8",
    maxBuffer: 16 * 1024 * 1024,
  });
  if (result.error || result.status !== 0)
    throw Error(
      result.error?.message || agent + " exited with status " + result.status,
    );
  return result.stdout.trim();
}
function catalog(agent) {
  if (agent === "claude") return ["haiku", "sonnet", "opus", "fable"];
  if (agent === "codex") {
    const response = JSON.parse(execute(agent, ["debug", "models"]));
    return (response.models || response)
      .filter((model) => model.slug && model.visibility !== "hide")
      .sort((a, b) => (a.priority || 0) - (b.priority || 0))
      .map((model) => model.slug);
  }
  return execute(agent, ["models"])
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => /^[\w.@-]+\/\S+$/.test(line));
}
function defaultModel(agent, available) {
  if (agent === "codex")
    return available.find((id) => id.includes("luna")) || "gpt-6-luna";
  if (agent === "claude") return "haiku";
  return available.find((id) => id.endsWith("-free"));
}
export function models(agent) {
  const list = catalog(agent),
    preferred = defaultModel(agent, list);
  if (!list.length) throw Error("No models available for " + agent);
  for (const id of list) console.log(id === preferred ? "*" : " ", id);
}
export function status() {
  for (const agent of agents) {
    try {
      const version = execute(agent, ["--version"]);
      let active;
      try {
        if (agent === "claude")
          active =
            Boolean(process.env.ANTHROPIC_API_KEY) ||
            JSON.parse(execute(agent, ["auth", "status"])).loggedIn;
        else if (agent === "codex")
          active =
            Boolean(process.env.OPENAI_API_KEY || process.env.CODEX_API_KEY) ||
            spawnSync(agent, ["login", "status"]).status === 0;
        else
          active = Boolean(
            execute(agent, ["auth", "list"]).match(
              /credential|account|provider/i,
            ),
          );
      } catch {
        active = false;
      }
      console.log(agent, version, active ? "logged in" : "no confirmed login");
    } catch (e) {
      console.log(agent, e.message);
    }
  }
}
function answer(agent, model, effort, prompt) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "rawfeed-translate-"));
  const modelArgs = model ? ["--model", model] : [];
  try {
    if (agent === "claude")
      return execute(
        agent,
        [
          "-p",
          "--output-format",
          "text",
          "--tools",
          "",
          "--disallowedTools",
          "mcp__*",
          ...modelArgs,
          "--effort",
          effort,
        ],
        prompt,
        cwd,
      );
    if (agent === "codex") {
      execute(
        agent,
        [
          "exec",
          "--sandbox",
          "read-only",
          "--skip-git-repo-check",
          "--ephemeral",
          "--output-last-message",
          "answer.md",
          ...modelArgs,
          "-c",
          "model_reasoning_effort=" + JSON.stringify(effort),
          "-",
        ],
        prompt,
        cwd,
      );
      return read(path.join(cwd, "answer.md"));
    }
    fs.writeFileSync(path.join(cwd, "request.md"), prompt);
    return execute(
      agent,
      [
        "run",
        "--agent",
        "plan",
        "--file",
        "request.md",
        ...modelArgs,
        "Return only the translated file.",
      ],
      undefined,
      cwd,
    );
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
  }
}
function validateData(a, b, key = "") {
  if (typeof a !== typeof b || Array.isArray(a) !== Array.isArray(b))
    throw Error("Changed type at " + key);
  if (a && typeof a === "object") {
    if (
      !b ||
      JSON.stringify(Object.keys(a).sort()) !==
        JSON.stringify(Object.keys(b).sort())
    )
      throw Error("Changed keys at " + key);
    for (const k of Object.keys(a)) validateData(a[k], b[k], k);
  } else if (
    (typeof a !== "string" ||
      /^(https?:|\/|#)/.test(a) ||
      /^(provider|mapping|type|action|theme|theme_light|theme_dark|lang|shortname|repo|repo_id|repo_category|category_id|user|hostname|name|address|logo|qrcode|enable|id|icon|style|path|url)$/.test(
        key,
      )) &&
    a !== b
  )
    throw Error("Changed configuration at " + key);
}
export async function translate({
  command,
  args,
  option,
  codes,
  primary,
  confirmed,
}) {
  if (args.includes("--install-skill")) {
    for (const root of [".claude", ".agents"]) {
      const dir = path.join(root, "skills/rawfeed-translate");
      fs.mkdirSync(dir, { recursive: true });
      fs.copyFileSync("scripts/templates/SKILL.md", path.join(dir, "SKILL.md"));
    }
    return;
  }
  const roots = {
    posts: "_posts",
    pages: "_pages",
    pixels: "_pixels",
    data: "_data/screen",
  };
  const specific = {
    blog: "posts",
    page: "pages",
    pixel: "pixels",
    config: "data",
  }[command.split(":")[0]];
  const kinds = specific
    ? [specific]
    : option("--only")?.split(",") || Object.keys(roots);
  const requested = option("-l") || option("--lang");
  if (requested && (!codes.includes(requested) || requested === primary))
    throw Error("Invalid target language");
  const jobs = [];
  const ignores = (option("-i") || option("--ignore") || "")
    .split(",")
    .filter(Boolean);
  for (const lang of requested
    ? [requested]
    : codes.filter((c) => c !== primary))
    for (const kind of kinds) {
      const dir = roots[kind];
      if (!dir) throw Error("Unknown translation type: " + kind);
      const files = fs
        .readdirSync(dir, { withFileTypes: true })
        .filter(
          (f) =>
            f.isFile() &&
            /\.(md|yml)$/.test(f.name) &&
            !(kind === "data" && f.name === "head.yml"),
        )
        .map((f) => [path.join(dir, f.name), f.name]);
      if (kind === "pages")
        for (const section of [
          "blog/index.md",
          "blog/tags/index.md",
          "pixels/index.md",
        ])
          files.push([section, section]);
      for (const [source, name] of files) {
        if (
          ignores.some(
            (pattern) =>
              path.matchesGlob(source, pattern) ||
              path.matchesGlob(name, pattern),
          )
        )
          continue;
        const text = read(source),
          digest = hash(
            kind === "data" ? text : text.replace(/^ref:.*\r?\n/m, ""),
          );
        const ref =
          kind === "data" || !source.startsWith(dir + "/")
            ? null
            : matter(text).data.ref ||
              path.basename(source, ".md").replace(/^\d{4}-\d{2}-\d{2}-/, "");
        let dest = path.join(dir, lang, name);
        const targetDir = path.dirname(dest);
        if (ref && fs.existsSync(targetDir)) {
          const found = fs
            .readdirSync(targetDir)
            .find(
              (f) =>
                f.endsWith(".md") &&
                matter(read(path.join(targetDir, f))).data.ref === ref,
            );
          if (found) dest = path.join(targetDir, found);
        }
        if (fs.existsSync(dest)) {
          const old = read(dest),
            marker = old.match(
              /^#?\s*rawfeed_source:\s*["']?([a-f0-9]{12,64})/m,
            )?.[1];
          if (
            old !== text &&
            (!marker ||
              marker === digest ||
              !args.some((a) => ["--update", "-u"].includes(a)))
          )
            continue;
        }
        console.log(source, "->", dest);
        jobs.push({ source, dest, lang, text, digest, kind, ref });
      }
    }
  if (!jobs.length || args.some((a) => ["-n", "--dry-run"].includes(a))) return;
  const agent = option("-a") || option("--agent") || option("--with");
  if (!agents.includes(agent)) throw Error("Choose an agent with -a");
  const effort = option("-e") || option("--effort") || "medium";
  if (!["low", "medium", "high"].includes(effort))
    throw Error("Invalid effort");
  let model = option("-m") || option("--model");
  if (!model) {
    let available = [];
    try {
      available = catalog(agent);
    } catch (e) {
      if (agent !== "codex") throw e;
    }
    model = defaultModel(agent, available);
    if (!model) throw Error("Select a model with --model");
  }
  if (!(await confirmed("Translate " + jobs.length + " files?"))) return;
  for (const { source, dest, lang, text, digest, kind, ref } of jobs)
    try {
      let output = dest;
      let translated = answer(
        agent,
        model,
        effort,
        read("scripts/templates/SKILL.md") +
          "\nTranslate into " +
          lang +
          ". Return only the complete file.\n" +
          text,
      );
      if (!translated.trim()) throw Error("Empty answer");
      if (kind === "data") {
        validateData(YAML.parse(text), YAML.parse(translated));
        translated = "# rawfeed_source: " + digest + "\n" + translated;
      } else {
        const original = matter(text),
          result = matter(translated);
        if (
          !translated.startsWith("---") ||
          result.data.layout !== original.data.layout ||
          String(result.data.date) !== String(original.data.date)
        )
          throw Error("Invalid front matter");
        const tokens = (s) =>
          s.match(/\{%[\s\S]*?%\}|\{\{[\s\S]*?\}\}|^`{3,}[^\n]*$/gm) || [];
        if (JSON.stringify(tokens(text)) !== JSON.stringify(tokens(translated)))
          throw Error("Changed code or Liquid tags");
        if (ref) {
          const slug = String(
            kind === "pages"
              ? result.data.permalink || result.data.title
              : result.data.title,
          )
            .normalize("NFKD")
            .replace(/\p{Mark}/gu, "")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");
          const datePrefix =
            path.basename(source).match(/^\d{4}-\d{2}-\d{2}-/)?.[0] || "";
          if (slug)
            output = path.join(path.dirname(dest), datePrefix + slug + ".md");
          if (output !== dest && fs.existsSync(output))
            throw Error("Translation path already exists: " + output);
          result.data.ref = ref;
        } else if (original.data.permalink)
          result.data.permalink = original.data.permalink;
        translated = matter.stringify(result.content, {
          ...result.data,
          rawfeed_source: digest,
        });
      }
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(output + ".tmp", translated);
      fs.renameSync(output + ".tmp", output);
      if (output !== dest && fs.existsSync(dest)) fs.unlinkSync(dest);
      if (ref && !matter(read(source)).data.ref)
        fs.writeFileSync(
          source,
          read(source).replace(
            /^---\r?\n/,
            "---\nref: " + JSON.stringify(ref) + "\n",
          ),
        );
    } catch (e) {
      console.error(source, e.message);
      process.exitCode = 1;
    }
}
