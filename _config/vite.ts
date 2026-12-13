// Vite plugin of the development server: assets with Liquid front matter, the files of pub/ and
// reload on content changes.
import fs from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';
import type { HmrContext, ViteDevServer } from 'vite';
import { siteConfig } from './generic/site.ts';

// Content types for files in pub/. Text files (and anything unknown) are sent as text/plain so a
// browser shows them raw, like Jekyll does.
const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.htm': 'text/html; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.pdf': 'application/pdf',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif',
  '.webp': 'image/webp', '.avif': 'image/avif', '.svg': 'image/svg+xml',
};
// Serves a real file from pub/ during development. Astro answers a browser navigation (Accept:
// text/html) for any path with its 404 page, so the file must be sent before Astro sees it.
// Directories and missing files go on to Astro, and names starting with "." or "_" are skipped
// like the build does.
function servePubFile(req: IncomingMessage, res: ServerResponse, next: () => void, prefix: string) {
  const root = path.resolve('pub');
  const rel = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname)
    .slice((prefix + '/pub/').length);
  if (rel.split('/').some(part => /^[._]/.test(part))) return next();
  const file = path.resolve(root, rel);
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return next();
  res.setHeader('Content-Type', types[path.extname(file).toLowerCase()] || 'text/plain; charset=utf-8');
  fs.createReadStream(file).pipe(res);
}
export const contentReload = {
  name: 'rawfeed-content-reload',
  configureServer(server: ViteDevServer) {
    // Route source assets through Astro before Vite serves the files directly.
    const prefix = siteConfig.base.replace(/\/$/, '');
    server.middlewares.use((req: IncomingMessage, _res: ServerResponse, next: () => void) => {
      const assets = prefix + '/assets/';
      if (req.url?.startsWith(assets)) {
        req.url = prefix + '/rawfeed-dev-assets/' + req.url.slice(assets.length);
      }
      next();
    });
    // Returned hook: runs after Astro's, which puts its own guards on top of the stack.
    // pub/ goes above them, so Astro's 404 page never answers for a file in pub/.
    return () => server.middlewares.stack.unshift({
      route: '',
      handle: (req: IncomingMessage, res: ServerResponse, next: () => void) => {
        if (req.url?.startsWith(prefix + '/pub/')) return servePubFile(req, res, next, prefix);
        next();
      },
    });
  },
  handleHotUpdate({ file, server }: HmrContext) {
    // _config/: the CLI (blog:disable, lang:add...) and the user change it while the server runs.
    const isConfig = file.startsWith(path.resolve('_config') + path.sep);
    // Styles, browser scripts and Liquid templates are read by the site at build time, so they count as content.
    const isTheme = /\/src\/(styles|includes|scripts|templates)\//.test(file);
    if (isConfig || isTheme || (/\.(md|scss|html)$/.test(file) && !file.includes('/src/'))) {
      if (isConfig) server.moduleGraph.invalidateAll();
      const module = server.moduleGraph.getModulesByFile(new URL('../src/site.mjs', import.meta.url).pathname);
      for (const entry of module || []) server.moduleGraph.invalidateModule(entry);
      server.ws.send({ type: 'full-reload' });
      return [];
    }
  },
};
