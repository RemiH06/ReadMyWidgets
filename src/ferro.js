// Ferrofluido (widget E): una mancha negra en un plato redondo, como el
// ferrofluido sobre un imán. Sin datos. Es un cuerpo redondo del que salen
// picos, como en la inestabilidad de Rosensweig: el líquido se levanta en
// puntas donde hay campo. Los picos respiran en CSS (cada uno a su ritmo) y el
// conjunto gira despacio. Un filtro gooey los funde en la base; el desenfoque es
// poco para que las puntas sigan siendo puntas.
// El brillo es la forma de la mancha menos ella misma corrida hacia la luz: queda
// una media luna arriba a la izquierda, como el reflejo sobre el líquido.
// El plato es un objeto, igual en los dos temas (como el disco de la matriz).
// Cada animación es CSS y arranca en un cuadro fijo: con reduced-motion, el
// primer cuadro es el mismo dibujo.
import tokens from './tokens.json' with { type: 'json' };
import { W } from './card.js';
import { n, svg } from './svg.js';
import { random } from './nixie.js';

const H = 220;
const CX = W / 2;
const CY = H / 2;
const DISH = 100; // radio del plato
const SEED = 0xfe770;
const SPIKES = 9;
const BODY = 40; // radio del cuerpo redondo
const LEN = [50, 86]; // largo de un pico desde el centro del plato
const WIDTH = [15, 22]; // ancho de la base de un pico
const BLUR = 3; // poco: las puntas no se redondean
// Alfa del campo → alfa visible: corte suave alrededor de 0.3 para el cuerpo y
// alrededor de 0.6 para el brillo.
const TABLE = '0 0 0 1 1 1 1 1 1 1 1';
const INNER = '0 0 0 0 0 0 1 1 1 1 1';
const SHIFT = 3; // el brillo, corrido en contra de la luz
const REACH = LEN[1] + 3 * BLUR;

const between = (rand, [lo, hi]) => lo + (hi - lo) * rand();

// Picos repartidos alrededor del cuerpo, con un poco de azar en ángulo y largo.
// Cada uno es un triángulo con la base dentro del cuerpo y la punta afuera; se
// escala en CSS desde el centro, así que se alarga y se acorta sin cambiar su forma.
function spikes(rand) {
  const step = 360 / SPIKES;
  return Array.from({ length: SPIKES }, (_, i) => {
    const angle = Math.round(i * step + between(rand, [-step / 3, step / 3]));
    const [len, w] = [between(rand, LEN), between(rand, WIDTH)];
    const dur = Math.round(between(rand, [4000, 8000]));
    const delay = -Math.round(between(rand, [0, dur]));
    return (
      `<g transform="rotate(${angle})"><path class="s" d="M${n(-w)} 0L0 ${n(-len)}L${n(w)} 0Z" ` +
      `style="animation-duration:${dur}ms;animation-delay:${delay}ms"/></g>`
    );
  }).join('');
}

export function ferro(t) {
  const f = tokens.ferro;
  const rand = random(SEED);
  const filter =
    `<filter id="f" filterUnits="userSpaceOnUse" x="${-REACH}" y="${-REACH}" width="${2 * REACH}" height="${2 * REACH}" color-interpolation-filters="sRGB">` +
    `<feGaussianBlur stdDeviation="${BLUR}" result="b"/>` +
    `<feComponentTransfer in="b" result="body"><feFuncA type="table" tableValues="${TABLE}"/></feComponentTransfer>` +
    `<feComponentTransfer in="b" result="i"><feFuncA type="table" tableValues="${INNER}"/></feComponentTransfer>` +
    `<feOffset dx="${SHIFT}" dy="${SHIFT}" result="o"/><feComposite in="i" in2="o" operator="out" result="c"/>` +
    `<feFlood flood-color="${f.shine}"/><feComposite in2="c" operator="in" result="s"/>` +
    `<feMerge><feMergeNode in="body"/><feMergeNode in="s"/></feMerge></filter>`;
  const body =
    `<defs>${filter}</defs>` +
    `<circle cx="${CX}" cy="${CY}" r="${DISH}" fill="${f.dish}" stroke="${t.border}"/>` +
    `<g transform="translate(${CX} ${CY})" fill="${f.fluid}" filter="url(#f)">` +
    `<g class="o" style="animation-duration:60000ms"><circle r="${BODY}"/>${spikes(rand)}</g></g>`;
  const css =
    `.o{animation:o linear infinite}@keyframes o{to{transform:rotate(360deg)}}` +
    `.s{animation:s ease-in-out infinite alternate}@keyframes s{from{transform:scale(.8)}to{transform:scale(1.1)}}` +
    `@media (prefers-reduced-motion:reduce){.o,.s{animation:none}}`;
  // Sin caja: el contenedor es el plato.
  return svg({ width: W, height: H, t, title: LABEL, body, css, frame: false });
}

// `<title>` del SVG y `alt` del snippet (RNF-11).
export const LABEL = 'Ferrofluido: una mancha negra con picos que se levantan sobre un imán';
export { DISH, H, REACH, SPIKES };
