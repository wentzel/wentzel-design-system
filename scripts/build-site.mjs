import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const SITE = path.join(ROOT, '_site');

async function main() {
  await fs.rm(SITE, { recursive: true, force: true });
  await fs.mkdir(SITE, { recursive: true });

  const copies = [
    ['preview/index.html', 'index.html'],
    ['dist/web/tokens.css', 'tokens.css'],
    ['dist/web/tokens-light.json', 'tokens-light.json'],
    ['dist/web/tokens-dark.json', 'tokens-dark.json'],
    ['dist/web/tokens.js', 'tokens.js'],
  ];

  await Promise.all(
    copies.map(([src, dest]) =>
      fs.copyFile(path.join(ROOT, src), path.join(SITE, dest)),
    ),
  );

  // Prevent Jekyll processing on GitHub Pages.
  await fs.writeFile(path.join(SITE, '.nojekyll'), '', 'utf8');

  console.log(`Built preview site into ${path.relative(ROOT, SITE)}/ (${copies.length} files).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
