import { defineConfig } from 'astro/config';
import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';

const config = YAML.parse(fs.readFileSync('_config.yml', 'utf8'));

// Content types for files in pub/. Text files (and anything unknown) are sent as text/plain so a
// browser shows them raw, like Jekyll does.
const types = {
  '.html': 'text/html; charset=utf-8', '.htm': 'text/html; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.pdf': 'application/pdf',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif',
  '.webp': 'image/webp', '.avif': 'image/avif', '.svg': 'image/svg+xml',
};
// Serves a real file from pub/ during development. Astro answers a browser navigation (Accept:
// text/html) for any path with its 404 page, so the file must be sent before Astro sees it.
// Directories and missing files go on to Astro, and names starting with "." or "_" are skipped
// like the build does.
function servePubFile(req, res, next, prefix) {
  const root = path.resolve('pub');
  const rel = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    .slice((prefix + '/pub/').length);
  if (rel.split('/').some(part => /^[._]/.test(part))) return next();
  const file = path.resolve(root, rel);
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return next();
  res.setHeader('Content-Type', types[path.extname(file).toLowerCase()] || 'text/plain; charset=utf-8');
  fs.createReadStream(file).pipe(res);
}
export default defineConfig({
  site: config.url || undefined,
  base: config.baseurl || '/',
  // Collapse whitespace as HTML does; the default also drops the spaces between elements on new lines.
  compressHTML: true,
  vite: {
    server: { watch: { ignored: ['**/dist/**'] } },
    plugins: [{
      name: 'rawfeed-content-reload',
      configureServer(server) {
        // Route source assets through Astro before Vite serves the files directly.
        const prefix = (config.baseurl || '').replace(/\/$/, '');
        server.middlewares.use((req, _res, next) => {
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
          handle: (req, res, next) => {
            if (req.url?.startsWith(prefix + '/pub/')) return servePubFile(req, res, next, prefix);
            next();
          },
        });
      },
      handleHotUpdate({ file, server }) {
        if (/\.(md|yml|scss|html)$/.test(file) && !file.includes('/src/')) {
          const module = server.moduleGraph.getModulesByFile(new URL('./src/site.mjs', import.meta.url).pathname);
          for (const entry of module || []) server.moduleGraph.invalidateModule(entry);
          server.ws.send({ type: 'full-reload' });
          return [];
        }
      },
    }],
  },
});
