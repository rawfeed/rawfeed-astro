// Astro requires this file when i18n.routing is "manual" (_config/generic/i18n.ts). The localized pages are
// built by src/site.mjs, so every request goes through unchanged.
export const onRequest = (_context, next) => next();
