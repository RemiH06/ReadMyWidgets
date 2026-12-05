import { test } from 'node:test';
import assert from 'node:assert/strict';
import tokens from '../src/tokens.json' with { type: 'json' };
import { generate } from '../src/cli.js';
import { MERIDIANS, PARALLELS, SIZE } from '../src/globe.js';
import { FIXTURE_GLOBE, fixtureDeps } from '../src/preview.js';

const run = (inputs) => generate(inputs, fixtureDeps());
const { files, widgets } = await run(FIXTURE_GLOBE);

test('globe: un archivo por tema, meridianos de color, paralelos y sin caja', () => {
  assert.deepEqual([...files.keys()].sort(), ['globe-dark.svg', 'globe-light.svg']);
  for (const [file, svg] of files) {
    assert.match(svg, new RegExp(`viewBox="0 0 ${SIZE} ${SIZE}"`), file);
    assert.equal(svg.match(/class="m"/g).length, MERIDIANS, file);
    assert.equal(svg.match(/<path d="M-?[\d.]+ -?[\d.]+H/g).length, PARALLELS.length, file);
    for (const color of tokens.globe.meridians) assert.ok(svg.includes(color), `${file} ${color}`);
    assert.doesNotMatch(svg, /<rect /, file);
  }
  assert.deepEqual(widgets.map((w) => w.name), ['globe']);
});

test('globe: quieto con reduced-motion, cada meridiano en su longitud', () => {
  const svg = files.get('globe-dark.svg');
  assert.match(svg, /prefers-reduced-motion:reduce\)\{\.m\{animation:none\}\}/);
  // El primer meridiano es un círculo completo; el del medio (90°) queda de canto.
  assert.match(svg, /class="m" r="64" stroke="[^"]+" transform="scale\(1 1\)"/);
  assert.match(svg, /transform="scale\(0 1\)"/);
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
