import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generate } from '../src/cli.js';
import { NAMES, SIZE } from '../src/emblem.js';
import { FIXTURE_EMBLEMS, fixtureDeps } from '../src/preview.js';

const run = (inputs) => generate(inputs, fixtureDeps());
const { files, widgets } = await run(FIXTURE_EMBLEMS);

test('emblems: un archivo por emblema y tema, cuadrados y sin caja', () => {
  const expected = NAMES.flatMap((name) => [`emblem-${name}-dark.svg`, `emblem-${name}-light.svg`]).sort();
  assert.deepEqual([...files.keys()].sort(), expected);
  for (const [file, svg] of files) {
    assert.match(svg, new RegExp(`viewBox="0 0 ${SIZE} ${SIZE}"`), file);
    assert.match(svg, /class="a"/, file);
    assert.match(svg, /prefers-reduced-motion:reduce\)\{\.a,\.b\{animation:none\}\}/, file);
    assert.doesNotMatch(svg, /<rect x="0\.5"|undefined|NaN/, file);
  }
  assert.deepEqual(widgets.map((w) => w.name), NAMES.map((name) => `emblem-${name}`));
  for (const w of widgets) assert.ok(w.alt.length > 10, w.name);
});

test('emblems: casi todo el ciclo quieto (el gesto es corto)', () => {
  // Cada emblema declara al menos un tramo largo sin movimiento, del tipo "0%,70%,100%".
  for (const name of NAMES) {
    const svg = files.get(`emblem-${name}-dark.svg`);
    assert.match(svg, /@keyframes a\{0%(,\d+%)*,100%\{/, name);
  }
});

test('emblems: un nombre desconocido falla diciendo los que hay', async () => {
  await assert.rejects(run({ emblems: ['cometa'] }), /emblems: "cometa" no existe; usa telescope/);
});

test('emblems: peso, autocontenido, sin fuente y determinista (RNF-01, RNF-02, RNF-04)', async () => {
  const again = (await run(FIXTURE_EMBLEMS)).files;
  for (const [file, svg] of files) {
    assert.ok(Buffer.byteLength(svg) < 100 * 1024, file);
    assert.doesNotMatch(svg.replace(/xmlns="http:\/\/www\.w3\.org\/2000\/svg"/, ''), /https?:/, file);
    assert.doesNotMatch(svg, /<script|<foreignObject|@font-face/i, file);
    assert.equal(svg, again.get(file), file);
  }
});
