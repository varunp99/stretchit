import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { muscles } from './shared/muscles.ts';

/** GitHub Pages serves only files that exist, so every address gets its own copy of the page. */
const pageFiles = (out: string): Plugin => ({
  name: 'page-files',
  closeBundle() {
    const html = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
    fs.mkdirSync(path.join(out, 'muscle'), { recursive: true });
    for (const m of muscles) fs.writeFileSync(path.join(out, 'muscle', `${m.id}.html`), html.replace(/<title>.*<\/title>/, () => `<title>${m.name} stretch | stretch it</title>`));
    fs.writeFileSync(path.join(out, 'about.html'), html.replace(/<title>.*<\/title>/, '<title>About | stretch it</title>'));
    fs.writeFileSync(path.join(out, '404.html'), html);
  },
});

export default defineConfig(({ mode }) => {
  const pages = mode === 'pages'; // npm run build:pages
  return {
    // The published address ends in the repository's name. The workflow passes the real one in.
    base: pages ? process.env.BASE_PATH || '/stretchit/' : '/',
    plugins: [react(), pages && pageFiles('dist-pages')],
    server: { host: '127.0.0.1', port: 5173, proxy: { '/api': 'http://127.0.0.1:8787' } },
    build: { outDir: pages ? 'dist-pages' : 'dist', chunkSizeWarningLimit: 1500 },
  };
});
