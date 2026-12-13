import { defineConfig } from 'astro/config';
import { contentReload, i18n, integrations, siteConfig } from './_config/index.ts';

// Values are in _config/. This file only hands them to Astro.
export default defineConfig({
  site: siteConfig.url || undefined,
  base: siteConfig.base || '/',
  trailingSlash: siteConfig.trailingSlash,
  // Collapse whitespace as HTML does; the default also drops the spaces between elements on new lines.
  compressHTML: true,
  i18n,
  integrations,
  vite: {
    server: { watch: { ignored: ['**/dist/**'] } },
    plugins: [contentReload],
  },
});
