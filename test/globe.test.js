import { test } from 'node:test';
import assert from 'node:assert/strict';
import tokens from '../src/tokens.json' with { type: 'json' };
import { generate } from '../src/cli.js';
import { LANDS, SIZE } from '../src/globe.js';
import { FIXTURE_GLOBE, fixtureDeps } from '../src/preview.js';

const run = (inputs) => generate(inputs, fixtureDeps());
const { files, widgets } = await run(FIXTURE_GLOBE);

test('globe: un planeta por tema, océano, continentes en franja doble y sin caja', () => {
  assert.deepEqual([...files.keys()].sort(), ['globe-dark.svg', 'globe-light.svg']);
  for (const [file, svg] of files) {
    assert.match(svg, new RegExp(`viewBox="0 0 ${SIZE} ${SIZE}"`), file);
    // Cada continente son tres elipses, y la franja va dos veces para que la vuelta no tenga corte.
    assert.equal(svg.match(/<ellipse /g).length, LANDS * 3 * 2, file);
    for (const color of Object.values(tokens.planet)) assert.ok(svg.includes(color), `${file} ${color}`);
    assert.doesNotMatch(svg, /<rect /, file);
    assert.doesNotMatch(svg, /undefined|NaN/, file);
  }
  // Es un objeto: el dibujo es igual en los dos temas (solo cambia el CSS de texto que pone svg()).
  const draw = (f) => files.get(f).slice(files.get(f).indexOf('</style>'));
  assert.equal(draw('globe-dark.svg'), draw('globe-light.svg'));
  assert.deepEqual(widgets.map((w) => w.name), ['globe']);
});

test('globe: quieto con reduced-motion', () => {
  assert.match(files.get('globe-dark.svg'), /prefers-reduced-motion:reduce\)\{\.l\{animation:none\}\}/);
});

test('globe: peso, autocontenido, sin fuente y determinista (RNF-01, RNF-02, RNF-04)', async () => {
  const again = (await run(FIXTURE_GLOBE)).files;
  for (const [file, svg] of files) {
    assert.ok(Buffer.byteLength(svg) < 100 * 1024, file);
    assert.doesNotMatch(svg.replace(/xmlns="http:\/\/www\.w3\.org\/2000\/svg"/, ''), /https?:/, file);
    assert.doesNotMatch(svg, /<script|<foreignObject|@font-face/i, file);
    assert.equal(svg, again.get(file), file);
  }
});
