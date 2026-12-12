import { defineConfig } from 'astro/config';
import fs from 'node:fs';
import YAML from 'yaml';

const config = YAML.parse(fs.readFileSync('_config.yml', 'utf8'));
export default defineConfig({
  site: config.url || undefined,
  base: config.baseurl || '/',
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
