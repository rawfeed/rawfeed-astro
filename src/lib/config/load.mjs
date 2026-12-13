import { language, markdownConfig, services, siteConfig, themeConfig } from "../../../_config/index.ts";

// Interface texts: _config/screen/<name>.ts, and _config/screen/<code>/<name>.ts for each other
// language. data.screen.<name> (and data.screen.<code>.<name>) is the default export of the file.
const data = { screen: {} };
const screens = import.meta.glob("../../../_config/screen/**/*.ts", { eager: true, import: "default" });
for (const [file, value] of Object.entries(screens)) {
  const keys = file.slice("../../../_config/screen/".length, -".ts".length).split("/");
  const key = keys.pop();
  keys.reduce((object, part) => (object[part] ??= {}), data.screen)[key] = value;
}
// The settings are handed to the templates in the same shape, so a language can still override
// them in _config/screen/<code>/generic.ts or head.ts.
const { title, author, seo, feeds } = siteConfig;
const { sass, colors, ...appearance } = themeConfig;
data.generic = {
  title, author, seo, feeds, ...appearance,
  content: markdownConfig,
  layout: { language, colors },
};
data.screen = { ...data.screen, head: { head: services } };

export { data, sass };
