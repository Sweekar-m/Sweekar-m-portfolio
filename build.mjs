import { cp, mkdir, readFile, rm, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';
import assert from 'node:assert/strict';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const scripts = ['orbit.js', 'portfolio.js', 'flight.js'];
const publish = ['index.html', 'mark.svg', 'style.css', 'assets', ...scripts];
const html = await readFile('index.html', 'utf8');
const css = await readFile('style.css', 'utf8');
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
assert.equal(ids.length, new Set(ids).size, 'Duplicate ID in index.html');

for (const script of scripts) {
  const source = await readFile(script, 'utf8');
  new Script(source, { filename: script });
}
for (const [, ref] of html.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
  if (ref.startsWith('#')) {
    assert(ids.includes(ref.slice(1)), 'Unknown anchor ' + ref);
  } else if (!ref.includes(':')) {
    assert(publish.includes(ref) || ref.startsWith('assets/'), 'Unpublished ' + ref);
    assert((await stat(ref)).size, 'Empty file ' + ref);
  }
}
for (const [, asset] of css.matchAll(/url\(['"](assets\/[^'"]+)['"]\)/g)) {
  assert((await stat(asset)).size, 'Empty asset ' + asset);
}

await rm('dist', { recursive: true, force: true });
await mkdir('dist');
for (const path of publish)
  await cp(path, 'dist/' + path, {
    recursive: true,
    filter: (source) => source !== 'assets/art',
  });
console.log('Site ready in dist. Verified scripts, anchors and local assets.');
