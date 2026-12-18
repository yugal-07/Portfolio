// Smoke check for the WebGL fallback and sketch wiring. Run: node test/fallback.mjs
// Fails if a future edit removes the guard that shows plain text when 3D dies,
// or unwires the sketch palette/fonts from the 3D scene.
import { readFileSync } from 'node:fs';

const js = readFileSync(new URL('../_astro/tablero.DzAH4BAA.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../en/index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../en/sketch.css', import.meta.url), 'utf8');
const extras = readFileSync(new URL('../en/extras.js', import.meta.url), 'utf8');

const checks = [
  ['canvas guard removes fallback class', /if\(!r\)\{document\.documentElement\.classList\.remove\(`tablero-vivo`\)/.test(js)],
  ['WebGL guard removes fallback class', /if\(!i\)\{document\.documentElement\.classList\.remove\(`tablero-vivo`\)/.test(js)],
  ['context lost stops the loop', /muerto=!0/.test(js) && /let te=n=>\{if\(muerto\)return/.test(js)],
  ['article parse rejects missing page', /sin artículo/.test(js)],
  ['plain sections exist for fallback', /class="secciones"/.test(html)],
  ['3D canvas is present', html.includes('<canvas id="c"')],
  ['sketch stylesheet is linked last', html.includes('<link rel="stylesheet" href="sketch.css">')],
  ['no per-frame canvas filter or blend overlay', !css.includes('mix-blend-mode') && !html.includes('sketch-wobble')],
  ['paper grain lives in the shader', js.includes('0.96 + 0.07 * bn')],
  ['render scale adapts between 1x and 1.5x', js.split('Math.min(window.__dprCap').length - 1 === 1 && js.includes('window.__up>=2') && js.includes("dispatchEvent(new Event('resize'))")],
  ['canvas prefers the fast GPU without a preserved buffer', js.includes('preserveDrawingBuffer:!1') && js.includes('powerPreference:`high-performance`')],
  ['room raymarcher uses trimmed steps', js.includes('for (int i = 0; i < 44; i++)')],
  ['sketch palette overrides the dark theme', css.includes('--paper: #171512') && css.includes('--blanco: var(--ink)')],
  ['board shader uses the paper palette', js.includes('vec3(0.929, 0.902, 0.839)') && js.includes('vec3(0.090, 0.082, 0.070)')],
  ['coloso card keeps its red tint', js.includes('mix(c / max(m, 1e-3), RED, 0.40)')],
  ['canvas labels use handwriting fonts', js.includes('"Patrick Hand"') && js.includes('Caveat')],
  ['extras script is linked', html.includes('<script src="extras.js"></script>')],
  ['eight pieces wired (nav + sections)', (html.match(/data-pieza="/g) || []).length === 16 && js.includes('pawn2') && js.includes('pawn3')],
  ['extras tracks discovery without touching the core', extras.includes('MutationObserver') && extras.includes('localStorage') && extras.includes('Pieces found') && !extras.includes('extras-btn') && html.includes('class="sr"') && html.includes('id="piezas"')],
];

let failed = 0;
for (const [name, ok] of checks) {
  console.log(`${ok ? 'ok' : 'FAIL'}  ${name}`);
  if (!ok) failed++;
}
process.exit(failed ? 1 : 0);
