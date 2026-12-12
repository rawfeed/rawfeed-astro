import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";

function files(dir) {
  return fs.existsSync(dir)
    ? fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
        const file = path.join(dir, e.name);
        return e.isDirectory() ? files(file) : [file];
      })
    : [];
}
export function headers(args, option) {
  const targets = ["netlify", "cloudflare", "nginx", "caddy"];
  const selected = option("-t") || option("--target") || "all";
  const policy = option("--frame-ancestors") || "'self'";
  if (!/^[\w\s:/.*'-]+$/.test(policy) || /[\r\n]/.test(policy))
    throw Error("Invalid frame-ancestors");
  const coep = option("--coep");
  if (coep && !["credentialless", "require-corp"].includes(coep))
    throw Error("Invalid COEP");
  const values = {
    "Strict-Transport-Security":
      "max-age=31536000; includeSubDomains" +
      (args.includes("--preload") ? "; preload" : ""),
    "Cross-Origin-Opener-Policy": "same-origin",
    ...(coep ? { "Cross-Origin-Embedder-Policy": coep } : {}),
    "Content-Security-Policy": "frame-ancestors " + policy,
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  };
  for (const target of selected === "all" ? targets : selected.split(",")) {
    if (!targets.includes(target)) throw Error("Unknown target " + target);
    const dir = path.join(
      option("-o") || option("--output") || "headers",
      target,
    );
    const file = path.join(
      dir,
      { nginx: "rawfeed-headers.conf", caddy: "rawfeed-headers.caddy" }[
        target
      ] || "_headers",
    );
    const entries = Object.entries(values);
    const body =
      target === "nginx"
        ? entries
            .map(([k, v]) => "add_header " + k + ' "' + v + '" always;')
            .join("\n")
        : target === "caddy"
          ? "header {\n" +
            entries.map(([k, v]) => "  " + k + ' "' + v + '"').join("\n") +
            "\n}"
          : "/*\n" + entries.map(([k, v]) => "  " + k + ": " + v).join("\n");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(file, body + "\n", {
      flag: args.some((a) => ["-f", "--force"].includes(a)) ? "w" : "wx",
    });
    console.log(file);
  }
}
export async function doctor(dir = ".") {
  const { load } = await import("cheerio");
  const config = YAML.parse(
    fs.readFileSync(path.join(dir, "_config.yml"), "utf8"),
  );
  const errors = new Set();
  if (!config.url) console.warn("[!] Configure url for production");
  else if (!/^https?:\/\/[^/]+$/.test(config.url))
    errors.add("Configure url with an origin");
  if (config.baseurl && !/^\/[^/].*[^/]$|^\/[^/]$/.test(config.baseurl))
    errors.add("Invalid baseurl");
  const screen = (name) =>
    YAML.parse(
      fs.readFileSync(path.join(dir, "_data/screen", name + ".yml"), "utf8"),
    )[name];
  const head = screen("head"),
    captcha = head.captcha;
  if (captcha?.provider) {
    if (!["turnstile", "fraud_defense"].includes(captcha.provider))
      errors.add("Unknown captcha provider");
    if (!captcha[captcha.provider]?.site_key || !head.google?.apps_script?.url)
      errors.add("Missing captcha key or Apps Script URL");
  }
  if (head.google?.analytics?.enable && !head.google.analytics.id)
    console.warn("[!] Missing Google Analytics ID");
  const comments = screen("blog").post?.comments;
  if (
    comments?.provider === "giscus" &&
    ["repo", "repo_id", "category_id"].some((key) => !comments.giscus?.[key])
  )
    console.warn("[!] Incomplete Giscus configuration");
  if (comments?.provider === "disqus" && !comments.disqus?.shortname)
    console.warn("[!] Missing Disqus shortname");
  if (comments?.provider && !["giscus", "disqus"].includes(comments.provider))
    errors.add("Unknown comments provider");
  const output = path.join(dir, "dist");
  if (!fs.existsSync(path.join(output, "sitemap.xml")))
    console.warn("[!] Missing sitemap: build first");
  const robots = path.join(output, "robots.txt");
  if (
    !fs.existsSync(robots) ||
    !/^Sitemap:/m.test(fs.readFileSync(robots, "utf8"))
  )
    console.warn("[!] Missing robots sitemap");
  if (
    fs.existsSync(robots) &&
    /your_website_URL|^Disallow:\s*\/\s*$/m.test(
      fs.readFileSync(robots, "utf8"),
    )
  )
    errors.add("Invalid robots exclusion or sitemap");
  for (const file of files(output).filter((f) => f.endsWith(".html"))) {
    const $ = load(fs.readFileSync(file, "utf8"));
    $("[href],[src]").each((_, e) => {
      const url = $(e).attr("href") || $(e).attr("src");
      if (!url?.startsWith("/") || url.startsWith("//")) return;
      const pathname = url.split(/[?#]/)[0];
      const local =
        config.baseurl && pathname.startsWith(config.baseurl + "/")
          ? pathname.slice(config.baseurl.length)
          : pathname;
      if (!fs.existsSync(path.join(output, local)))
        errors.add("Missing " + url);
    });
  }
  if (errors.size) throw Error([...errors].join("\n"));
  console.log("[ok] Site checks passed");
}
export async function minify(dir = "dist") {
  if (!fs.existsSync(dir)) throw Error("Build the site first");
  const [
    { default: sharp },
    { minify: compressHtml },
    { minify: compressJs },
    { load },
  ] = await Promise.all([
    import("sharp"),
    import("html-minifier-terser"),
    import("terser"),
    import("cheerio"),
  ]);
  const base = YAML.parse(fs.readFileSync("_config.yml", "utf8")).baseurl || "";
  for (const file of files(path.join(dir, "assets/images")).filter((f) =>
    /\.(png|jpe?g)$/i.test(f),
  )) {
    for (const format of ["avif", "webp"]) {
      const dest = file.replace(/\.[^.]+$/, "." + format);
      if (!fs.existsSync(dest))
        await sharp(file).toFormat(format, { quality: 75 }).toFile(dest);
    }
  }
  for (const file of files(dir)) {
    if (file.endsWith(".js") && file.includes("/assets/js/"))
      fs.writeFileSync(
        file,
        (await compressJs(fs.readFileSync(file, "utf8"))).code,
      );
    if (!file.endsWith(".html")) continue;
    const $ = load(fs.readFileSync(file, "utf8"));
    $("img[src]").each((_, e) => {
      if ($(e).closest("pre,code,picture").length || $(e).attr("srcset"))
        return;
      const url = $(e).attr("src");
      if (
        !url.startsWith(base + "/assets/images/") ||
        !/\.(png|jpe?g)$/i.test(url)
      )
        return;
      const variants = ["avif", "webp"].map((ext) => ({
        ext,
        url: url.replace(/\.[^.]+$/, "." + ext),
      }));
      if (
        !variants.every((v) =>
          fs.existsSync(path.join(dir, v.url.slice(base.length))),
        )
      )
        return;
      $(e).wrap("<picture></picture>");
      for (const v of variants)
        $(e).before(
          $("<source>").attr({ type: "image/" + v.ext, srcset: v.url }),
        );
    });
    fs.writeFileSync(
      file,
      await compressHtml($.html(), {
        removeComments: true,
        collapseWhitespace: true,
        conservativeCollapse: true,
        keepClosingSlash: true,
      }),
    );
  }
}
