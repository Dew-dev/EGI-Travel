import { cp, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { site } from '../src/content/en.mjs';
import { articleTemplate, renderPages } from '../src/render.mjs';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));

const types = {
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};
const pages = renderPages();
const entries = new Map(pages.map(({ path, html }) => [path, ['text/html; charset=utf-8', html]]));

async function addAssets(directory) {
  for (const entry of await readdir(`public${directory}`, { withFileTypes: true })) {
    const path = `${directory}/${entry.name}`;
    if (entry.isDirectory()) {
      await addAssets(path);
      continue;
    }
    const type = types[extname(path)];
    if (!type) throw new Error(`Unsupported asset type: ${path}`);
    const binary = !type.startsWith('text/');
    const value = await readFile(`public${path}`, binary ? 'base64' : 'utf8');
    entries.set(path, [type, value, binary]);
  }
}

await addAssets('');
const sitemap = pages.filter(({ noindex }) => !noindex)
  .map(({ path }) => `  <url><loc>${site.origin}${path}</loc></url>`).join('\n');
entries.set('/sitemap.xml', ['application/xml; charset=utf-8', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap}\n</urlset>\n`]);
entries.set('/robots.txt', ['text/plain; charset=utf-8', `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${site.origin}/sitemap.xml\n`]);

for (const { path, html } of pages) {
  for (const [, attr, url] of html.matchAll(/(href|src|action)="(\/[^"?#]*)(?:[^"]*)"/g)) {
    if (!(entries.has(url) || attr === 'action' && url === '/api/inquiry')) {
      throw new Error(`Missing ${attr} target ${url} on ${path}`);
    }
  }
  if ((html.match(/<h1[ >]/g) ?? []).length !== 1) throw new Error(`Expected one h1 on ${path}`);
}
for (const [, asset] of entries.get('/styles.css')[1].matchAll(/url\('\/(.*?)'\)/g)) {
  if (!entries.has('/' + asset)) throw new Error(`Missing CSS asset: ${asset}`);
}

const worker = await readFile('src/worker.mjs', 'utf8');
const body = worker.replace("import { content, inquiryTypes } from './generated.mjs';", '');
const output = `const content = new Map(${JSON.stringify([...entries])});\nconst inquiryTypes = ${JSON.stringify(site.inquiryTypes)};\nconst publishedArticleTemplate = ${JSON.stringify(articleTemplate())};\n${body}`;
await mkdir('dist/server', { recursive: true });
await mkdir('dist/.openai', { recursive: true });
await writeFile('dist/server/index.js', output);
await cp('.openai/hosting.json', 'dist/.openai/hosting.json');
console.log(`Built ${pages.length - 1} pages, a 404, and ${entries.size - pages.length} assets. Worker gzip: ${Math.ceil(gzipSync(output).length / 1024)} KiB.`);
