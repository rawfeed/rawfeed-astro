import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawnSync } from "node:child_process";

test("creates an independent site and manages its content and settings", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "rawfeed-cli-"));
  const cli = path.resolve("scripts/rawfeed.mjs");
  const run = (cwd, args, input, env = {}) => {
    const result = spawnSync(process.execPath, [cli, ...args], {
      cwd,
      input,
      encoding: "utf8",
      env: { ...process.env, ...env },
    });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout;
  };
  try {
    run(process.cwd(), ["new", root]);
    run(root, ["create:draft"], "Astro fixture\n", { date: "2026-01-02" });
    const output = run(root, ["post:draft"], "2\n");
    assert.match(output, /astro-fixture/);
    assert.match(
      run(root, ["list:posts", "--date=2026-01-02"]),
      /Astro fixture/,
    );
    run(root, ["create:page"], "Example Page\n");
    assert.match(
      fs.readFileSync(path.join(root, "_pages/example-page.md"), "utf8"),
      /published: false/,
    );
    run(root, ["create:pixel"], "An image\n");
    run(root, ["restore:contact", "-y"]);
    run(root, ["home:blog"]);
    run(root, ["blog:disable"]);
    run(root, ["pixels:disable"]);
    run(root, ["lang:add", "es"]);
    assert.ok(fs.existsSync(path.join(root, "_pages/es/blog/tags/index.md")));
    assert.match(run(root, ["blog:translate", "-l", "es", "-n"]), /_posts\/es/);
    const bin = path.join(root, "test-bin");
    fs.mkdirSync(bin);
    const mock = path.join(bin, "claude");
    fs.writeFileSync(
      mock,
      "#!/usr/bin/env node\n" +
        "import fs from 'node:fs';const prompt=fs.readFileSync(0,'utf8');" +
        "const source=prompt.split('Return only the complete file.\\n').pop();" +
        "process.stdout.write(source.replace(/^title:.*$/m,'title: Prueba'));",
      { mode: 0o755 },
    );
    const mockEnv = { PATH: bin + path.delimiter + process.env.PATH };
    const ignored = fs
      .readdirSync(path.join(root, "_posts"))
      .filter((f) => f.endsWith(".md") && !f.includes("astro-fixture"))
      .join(",");
    run(
      root,
      ["blog:translate", "-a", "claude", "-l", "es", "-y", "-i", ignored],
      undefined,
      mockEnv,
    );
    const target = path.join(root, "_posts/es/2026-01-02-prueba.md");
    assert.match(fs.readFileSync(target, "utf8"), /rawfeed_source:/);
    assert.match(
      fs.readFileSync(
        path.join(root, "_posts/2026-01-02-astro-fixture.md"),
        "utf8",
      ),
      /ref: "astro-fixture"/,
    );
    assert.equal(
      run(root, ["blog:translate", "-l", "es", "-n", "-i", ignored]),
      "",
    );
    const before = fs.readFileSync(target, "utf8");
    fs.appendFileSync(
      path.join(root, "_posts/2026-01-02-astro-fixture.md"),
      "Updated text.\n",
    );
    fs.writeFileSync(mock, "#!/bin/sh\necho invalid-output\n");
    const failed = spawnSync(
      process.execPath,
      [
        cli,
        "blog:translate",
        "-a",
        "claude",
        "-l",
        "es",
        "-y",
        "--update",
        "-i",
        ignored,
      ],
      { cwd: root, encoding: "utf8", env: { ...process.env, ...mockEnv } },
    );
    assert.equal(failed.status, 1);
    assert.equal(fs.readFileSync(target, "utf8"), before);
    fs.writeFileSync(mock, "#!/bin/sh\nexit 2\n");
    const unauthorized = spawnSync(
      process.execPath,
      [
        cli,
        "blog:translate",
        "-a",
        "claude",
        "-l",
        "es",
        "-y",
        "--update",
        "-i",
        ignored,
      ],
      { cwd: root, encoding: "utf8", env: { ...process.env, ...mockEnv } },
    );
    assert.equal(unauthorized.status, 1);
    assert.equal(fs.readFileSync(target, "utf8"), before);
    run(root, ["headers", "-t", "nginx"]);
    assert.match(
      fs.readFileSync(
        path.join(root, "headers/nginx/rawfeed-headers.conf"),
        "utf8",
      ),
      /Strict-Transport-Security/,
    );
    run(root, ["lang:rm", "es", "-y"]);
    assert.ok(!fs.existsSync(path.join(root, "_pages/es")));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
