import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';

const output = 'dist';
const sourcePages = 'HTML pages';
const pages = readdirSync(sourcePages).filter(file => file.endsWith('.html'));
const slugs = new Set(pages.map(file => basename(file, '.html')));

function publishPage(source, filename) {
  const html = readFileSync(source, 'utf8').replace(
    /(\bhref=")(?:\.\.\/|HTML(?:%20| )pages\/)?([\w-]+)\.html(?=[?#"])/g,
    (match, attribute, slug) => {
      if (slug === 'index') return attribute + '/';
      return slugs.has(slug) ? attribute + '/' + slug : match;
    },
  );
  // Paths such as ../CSS/style.css still resolve to /CSS/style.css at root-level URLs.
  writeFileSync(join(output, filename), html);
}

rmSync(output, { recursive: true, force: true });
mkdirSync(output);
for (const folder of ['CSS', 'JS', 'assets', 'images']) {
  cpSync(folder, join(output, folder), {
    recursive: true,
    filter: source => !basename(source).startsWith('.'),
  });
}

for (const file of ['robots.txt', 'sitemap.xml']) {
  cpSync(file, join(output, file));
}

publishPage('index.html', 'index.html');
const redirects = [];
for (const page of pages) {
  const slug = basename(page, '.html');
  publishPage(join(sourcePages, page), page);
  redirects.push(`/HTML%20pages/${page} /${slug} 301`, `/HTML%20pages/${slug} /${slug} 301`);
}
writeFileSync(join(output, '_redirects'), redirects.join('\n') + '\n');
