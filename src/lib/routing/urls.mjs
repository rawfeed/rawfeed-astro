import { siteConfig } from "../../../_config/index.ts";

const base = siteConfig.base.replace(/\/$/, "");
const relative = (value) =>
  /^\/(?!\/)/.test(value ?? "") ? base + value : value;
const absolute = (value) =>
  /^\/(?!\/)/.test(value ?? "") ? siteConfig.url + relative(value) : value;
const slug = (value) =>
  String(value)
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Mark}/gu, "")
    .replace(/[^\p{Letter}\p{Number}]+/gu, "-")
    .replace(/^-|-$/g, "");

export { base, relative, absolute, slug };
