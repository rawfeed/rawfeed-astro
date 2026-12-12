// serve, build, preview, install, clean, backup and new.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { CLI, Fail, fail, info, ok, warn } from "./ui.mjs";
import { minify } from "../maintenance.mjs";

export function run(program, argv) {
  const result = spawnSync(program, argv, { stdio: "inherit" });
  // Stopping a server with Ctrl+C is a normal exit.
  if (result.signal === "SIGINT" || result.status === 130) return;
  if (result.error || result.status !== 0)
    throw new Fail(
      `${[program, ...argv].slice(0, 3).join(" ")} failed` +
        (result.error ? ": " + result.error.message : ""),
      { status: result.status || 1 },
    );
}
const ASTRO = "node_modules/astro/bin/astro.mjs";
export const astro = (argv) => run("node", [ASTRO, ...argv]);

// Astro's own options, shown as rawfeed-astro's.
function astroHelp(command) {
  const result = spawnSync("node", [ASTRO, command, "--help"], {
    encoding: "utf8",
  });
  console.log(
    (result.stdout || result.stderr).replace(
      /\bastro (?=build|dev|preview)/g,
      CLI + " ",
    ),
  );
}

// Value of a flag forwarded to Astro, as "--name value" or "--name=value".
function flag(argv, name) {
  const match = argv.find((arg) => arg.startsWith(name + "="));
  if (match) return match.slice(name.length + 1);
  return argv.includes(name) ? argv[argv.indexOf(name) + 1] : undefined;
}

export async function site(command, args) {
  const target = { serve: "dev" }[command] || command;
  if (args.some((arg) => ["--help", "-h"].includes(arg)))
    return astroHelp(target);
  const options = args
    .filter((arg) => !["--drafts", "--livereload", "--verbose"].includes(arg))
    .map((arg) => arg.replace(/^--destination(?==|$)/, "--outDir"));
  if (command === "serve" && !options.some((a) => /^--port(=|$)/.test(a)))
    options.push("--port", "4321");
  astro([target, ...options]);
  if (command === "build") await minify(flag(options, "--outDir") || "dist");
}

// Stops every Astro server of this project: the background one of `astro dev` and any
// `astro dev` or `astro preview` running in the foreground. Other projects are left alone.
export function stopServers() {
  const root = fs.realpathSync(".");
  const running = astroProcesses(root).filter(alive);
  // Astro's own stop first, so the background server shuts down the way it expects.
  spawnSync("node", [ASTRO, "dev", "stop"], { stdio: "ignore" });
  const stopped = [];
  for (const pid of running) {
    // Usually already gone with Astro's stop; signal only what is still up.
    if (!alive(pid)) {
      stopped.push(pid);
      continue;
    }
    try {
      process.kill(pid, "SIGTERM");
      stopped.push(pid);
    } catch (error) {
      warn(`[!] Could not stop the process ${pid}: ${error.message}`);
    }
  }
  if (stopped.length) ok(`Stopped ${stopped.length} Astro server(s): ${stopped.join(", ")}`);
  else info("No Astro server is running in this project.");
}

// Pids of `astro dev` and `astro preview` whose working directory is the project.
function astroProcesses(root) {
  const listed = spawnSync("ps", ["-eo", "pid=,args="], { encoding: "utf8" });
  const pids = [];
  for (const line of (listed.stdout || "").split("\n")) {
    const match = line.trim().match(/^(\d+)\s+(.*)$/);
    if (!match || Number(match[1]) === process.pid) continue;
    // Only node processes running Astro; a shell that merely mentions it is not a server.
    if (!/^(\S*\/)?node\s+\S*astro\.mjs\s+(dev|preview)\b/.test(match[2])) continue;
    // The working directory tells the projects apart. Linux only (/proc).
    try {
      if (fs.realpathSync(`/proc/${match[1]}/cwd`) === root) pids.push(Number(match[1]));
    } catch {
      // The process ended meanwhile, or it is not readable.
    }
  }
  return pids;
}

const alive = (pid) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};

export function install() {
  info("Installing dependencies...");
  run("npm", ["install"]);
  ok("Dependencies installed successfully!");
}

export function clean(everything) {
  warn(
    everything
      ? "Cleaning up project directories and files..."
      : "Cleaning cache...",
  );
  const removed = [".astro", "node_modules/.vite", "dist"].filter((dir) =>
    fs.existsSync(dir),
  );
  for (const dir of removed)
    fs.rmSync(dir, { recursive: true, force: true });
  if (!removed.length) return console.log("No items to clean.");
  ok("Items successfully removed:");
  for (const dir of removed) console.log("  - " + dir);
}

const BACKUP_FOLDERS = [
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
];

// Regular files of a path, without following symlinks.
function regularFiles(target) {
  const stat = fs.lstatSync(target);
  if (stat.isFile()) return [target];
  if (!stat.isDirectory()) return [];
  return fs
    .readdirSync(target)
    .flatMap((name) => regularFiles(path.join(target, name)));
}

export function backup({ destination, append = [] }) {
  if (destination && !fs.statSync(destination, { throwIfNoEntry: false })?.isDirectory())
    fail("Destination directory does not exist: " + destination);
  const folder = destination || "tmp";
  fs.mkdirSync(folder, { recursive: true });
  const now = new Date();
  const stamp = new Date(now - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 19)
    .replace("T", "_")
    .replaceAll(":", "-");
  const zip = path.resolve(folder, `backup-${stamp}.zip`);
  const root = fs.realpathSync(".");
  const sources = fs
    .readdirSync(".")
    .filter(
      (name) =>
        BACKUP_FOLDERS.includes(name) ||
        /\.(sh|py|rb|bat|ps1)$|^google.*\.html$/.test(name),
    );
  for (const extra of append) {
    const full = path.resolve(root, extra);
    if (full !== root && !full.startsWith(root + path.sep))
      warn(`[!] Skipped ${extra}: it must be inside the project folder`);
    else if (!fs.existsSync(full)) warn("[!] Warning: Path not found: " + extra);
    else sources.push(path.relative(root, full) || ".");
  }
  const files = [...new Set(sources.flatMap(regularFiles))];
  const result = spawnSync("zip", ["-q", zip, "-@"], {
    input: files.join("\n"),
    stdio: ["pipe", "inherit", "inherit"],
  });
  if (result.error || result.status !== 0)
    fail(
      "Error creating backup: " +
        (result.error?.message || "zip exited with status " + result.status),
    );
  ok("[✓] Backup created successfully: " + path.join(folder, path.basename(zip)));
}

export function createSite(directory = "my-site", { force }) {
  const target = path.resolve(directory);
  if (target === process.cwd() || process.cwd().startsWith(target + path.sep))
    fail("Choose a separate site directory");
  if (fs.existsSync(target) && !fs.statSync(target).isDirectory())
    fail(directory + " exists and is not a directory.");
  if (fs.existsSync(target) && fs.readdirSync(target).length && !force)
    fail(`Directory ${directory} is not empty!`, {
      hint: `Use the --force flag to proceed: ${CLI} new ${directory} --force`,
    });
  const entries = fs
    .readdirSync(".")
    .filter(
      (name) =>
        !["node_modules", "dist", ".git", ".astro", "tmp", "headers"].includes(
          name,
        ) &&
        !target.startsWith(path.resolve(name) + path.sep) &&
        target !== path.resolve(name),
    );
  fs.mkdirSync(target, { recursive: true });
  const previous = path.join(target, "rawfeed-backup-" + Date.now());
  for (const name of entries) {
    const dest = path.join(target, name);
    if (fs.existsSync(dest)) {
      fs.mkdirSync(previous, { recursive: true });
      fs.renameSync(dest, path.join(previous, name));
      warn(`Moved existing ${name} to ${path.join(previous, name)}`);
    }
    fs.cpSync(name, dest, { recursive: true });
  }
  if (fs.existsSync(previous))
    warn(
      `Previous files were kept in ${previous}. Delete that folder when you no longer need them.`,
    );
  ok("New rawfeed-astro site created at " + directory);
  info(`Next: cd ${directory} && npm install`);
}
