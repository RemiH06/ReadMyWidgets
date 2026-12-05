// Globo (widget decorativo): un globo de alambre inclinado como la Tierra que
// gira despacio. Sin datos. Va de acompañante, no de pieza: se pone junto a un
// texto (con `align="right"` en el README) y por eso es tenue, con poca opacidad.
// Cada meridiano es un círculo achatado en x por cos(longitud): girar el globo es
// animar ese achatamiento en CSS, cada meridiano desfasado según su longitud. El
// atributo `transform` guarda el mismo dibujo quieto para reduced-motion (la
// animación CSS lo reemplaza mientras corre). Los paralelos no se mueven.
import tokens from './tokens.json' with { type: 'json' };
import { n, svg } from './svg.js';

const SIZE = 160;
const R = 64;
const TILT = -23.5; // inclinación del eje, en grados
const MERIDIANS = 12; // uno cada 15°: un círculo cubre la longitud y su opuesta
const PARALLELS = [-60, -30, 0, 30, 60];
const PERIOD = 48000; // una vuelta, en milisegundos
const rad = (deg) => (deg * Math.PI) / 180;

function meridians(colors) {
  return Array.from({ length: MERIDIANS }, (_, i) => {
    const lon = (i * 180) / MERIDIANS;
    const delay = -Math.round((lon / 360) * PERIOD);
    return (
      `<circle class="m" r="${R}" stroke="${colors[i % colors.length]}" transform="scale(${n(Math.cos(rad(lon)))} 1)" ` +
      `style="animation-delay:${delay}ms"/>`
    );
  }).join('');
}

function parallels() {
  return PARALLELS.map((lat) => {
    const [x, y] = [R * Math.cos(rad(lat)), -R * Math.sin(rad(lat))];
    return `<path d="M${n(-x)} ${n(y)}H${n(x)}"/>`;
  }).join('');
}

export function globe(t) {
  const g = tokens.globe;
  const body =
    `<g transform="translate(${SIZE / 2} ${SIZE / 2}) rotate(${TILT})" fill="none" opacity="${g.opacity}">` +
    `<g stroke="${t.border}">${parallels()}<path d="M0 ${-R - 8}V${R + 8}"/></g>` +
    `<g stroke-width="1.5">${meridians(g.meridians)}</g>` +
    `<circle r="${R}" stroke="${t.border}"/></g>`;
  const css =
    `.m{vector-effect:non-scaling-stroke;animation:m ${PERIOD}ms linear infinite}` +
    // cos(lon + giro) en x: de 1 a −1 y de vuelta, con ease para que se parezca al coseno.
    `@keyframes m{0%{transform:scaleX(1);animation-timing-function:ease-in}25%{transform:scaleX(0);animation-timing-function:ease-out}` +
    `50%{transform:scaleX(-1);animation-timing-function:ease-in}75%{transform:scaleX(0);animation-timing-function:ease-out}100%{transform:scaleX(1)}}` +
    `@media (prefers-reduced-motion:reduce){.m{animation:none}}`;
  return svg({ width: SIZE, height: SIZE, t, title: LABEL, body, css, frame: false });
}

// `<title>` del SVG y `alt` del snippet (RNF-11).
export const LABEL = 'Globo de alambre inclinado que gira despacio';
export { MERIDIANS, PARALLELS, SIZE };
