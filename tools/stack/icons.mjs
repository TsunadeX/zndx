// Collects data-icon="<slug>" from stack.html and writes assets/js/stack-icons.js
// with the matching Simple Icons paths (CC0, https://simpleicons.org). Run via build.sh.
import { readFileSync, writeFileSync } from 'node:fs';
import * as si from 'simple-icons';
const [html, out] = process.argv.slice(2);
const slugs = [...new Set([...readFileSync(html, 'utf8').matchAll(/data-icon="([^"]+)"/g)].map(m => m[1]))];
const bySlug = Object.fromEntries(Object.values(si).filter(i => i && i.slug).map(i => [i.slug, i]));
const map = {};
for (const s of slugs) {
  const i = bySlug[s];
  if (!i) { console.error('missing icon:', s); process.exitCode = 1; continue; }
  map[s] = { p: i.path, h: i.hex, t: i.title };
}
writeFileSync(out, '/*! RAR86G stack icons | Simple Icons (CC0 1.0) https://simpleicons.org — logos are trademarks of their owners */\nwindow.RAR86GIcons=' + JSON.stringify(map) + ';\n');
console.log(Object.keys(map).length + ' icons ->', out);
