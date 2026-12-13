// Languages. `default` is the language of the files at the root (_posts, _pages, _config/screen...),
// served without a prefix. Other languages are optional: they get their own folders and addresses
// (/pt-br/...) and the header shows a language selector. The list is in _config/state.json: add one
// with `npm run rawfeed -- lang:add pt-br`.
import type { AstroUserConfig } from 'astro';
import state from '../state.json' with { type: 'json' };
import type { Language, LanguageConfig } from '../types.ts';

export const language: LanguageConfig = {
  default: 'en-US',
  available: state.languages,
};

const code = (item: Language) => (typeof item === 'string' ? item : item.code).toLowerCase();

// Astro's i18n option. "manual": Astro adds no routes, redirects or middleware; the localized
// pages are built by src/site.mjs.
export const i18n: AstroUserConfig['i18n'] = {
  defaultLocale: code(language.default),
  locales: [...new Set([language.default, ...language.available].map(code))],
  routing: 'manual',
};
