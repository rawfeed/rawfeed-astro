// The configuration of the site, used by astro.config.mjs, src/ and the CLI.
import state from './state.json' with { type: 'json' };

export { state };
export { siteConfig } from './site.ts';
export { i18n, language } from './i18n.ts';
export { integrations, services } from './integrations.ts';
export { markdownConfig } from './markdown.ts';
export { themeConfig } from './theme.ts';
export { contentReload } from './vite.ts';
export type * from './types.ts';
