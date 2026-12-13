// The configuration of the site, used by astro.config.mjs, src/ and the CLI.
import state from './state.json' with { type: 'json' };

export { state };
export { siteConfig } from './generic/site.ts';
export { i18n, language } from './generic/i18n.ts';
export { integrations, services } from './integrations.ts';
export { markdownConfig } from './generic/markdown.ts';
export { themeConfig } from './generic/theme.ts';
export { contentReload } from './vite.ts';
export type * from './types.ts';
