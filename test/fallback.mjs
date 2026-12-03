// Smoke check for the WebGL fallback. Run: node test/fallback.mjs
// Fails if a future edit removes the guard that shows plain text when 3D dies.
import { readFileSync } from 'node:fs';

const js = readFileSync(new URL('../_astro/tablero.DzAH4BAA.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../en/index.html', import.meta.url), 'utf8');

const checks = [
  ['canvas guard removes fallback class', /if\(!r\)\{document\.documentElement\.classList\.remove\(`tablero-vivo`\)/.test(js)],
  ['WebGL guard removes fallback class', /if\(!i\)\{document\.documentElement\.classList\.remove\(`tablero-vivo`\)/.test(js)],
  ['context lost stops the loop', /muerto=!0/.test(js) && /let te=n=>\{if\(muerto\)return/.test(js)],
  ['article parse rejects missing page', /sin artículo/.test(js)],
  ['plain sections exist for fallback', /class="secciones"/.test(html)],
];

let failed = 0;
for (const [name, ok] of checks) {
  console.log(`${ok ? 'ok' : 'FAIL'}  ${name}`);
  if (!ok) failed++;
}
process.exit(failed ? 1 : 0);
