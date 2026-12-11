import { readFileSync, writeFileSync, readdirSync, mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { createSite } from './site-content.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = path => readFileSync(join(root, path), 'utf8');
const cards = Object.fromEntries(readdirSync(join(root, 'cards'))
  .filter(name => name.endsWith('.md'))
  .map(name => [name, read('cards/' + name)]));
const { pages, sidebar } = createSite({
  cards,
  facets: JSON.parse(read('data/behavior-facets.json')),
  manifest: JSON.parse(read('data/source.json')),
  readme: read('README.md'),
  home: read('site/home.md')
});
const target = join(root, 'site/content');
// Only remove the ignored, generated content directory.
rmSync(target, { recursive: true, force: true });
for (const [path, content] of Object.entries(pages)) {
  const destination = join(target, path);
  mkdirSync(dirname(destination), { recursive: true });
  writeFileSync(destination, content, 'utf8');
}
writeFileSync(join(root, 'site/.vitepress/sidebar.generated.json'), JSON.stringify(sidebar, null, 2) + '\n', 'utf8');
console.log('Prepared ' + Object.keys(pages).length + ' pages; ' + (Object.keys(pages).length - 3) + ' RKU cards.');
