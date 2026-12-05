// Globo (widget decorativo): un planeta chico, océano azul y continentes verdes
// que giran despacio, con el eje inclinado como el de la Tierra. Sin datos. Se
// usa como ícono junto a un título, así que se lee a 24-32 px: formas grandes,
// pocos detalles.
// Girar es correr una franja de continentes de derecha a izquierda dentro del
// disco (recortada por un clipPath); la franja va dos veces seguida para que la
// vuelta no tenga corte. Encima, una sombra radial le da volumen y un borde claro
// hace de atmósfera. Con reduced-motion se queda en el primer cuadro.
import tokens from './tokens.json' with { type: 'json' };
import { n, svg } from './svg.js';
import { random } from './nixie.js';

const SIZE = 160;
const R = 70;
const TILT = -23.5; // inclinación del eje, en grados
const LOOP = 4 * R; // largo de la franja de continentes (una vuelta)
const LANDS = 7;
const PERIOD = 14000; // una vuelta, en milisegundos: más lento no se nota a 24-40 px
const SEED = 0x91a7e7;

// Continentes: manchas de tres elipses superpuestas, repartidas a lo largo de la
// franja y lejos de los polos.
function lands(rand) {
  const step = LOOP / LANDS;
  return Array.from({ length: LANDS }, (_, i) => {
    const x = i * step + rand() * step * 0.4;
    const y = (rand() - 0.5) * R * 1.1;
    const size = 14 + rand() * 18;
    return [0, 1, 2]
      .map((k) => {
        const dx = (rand() - 0.5) * size;
        const dy = (rand() - 0.5) * size * 0.8;
        return `<ellipse cx="${n(x + dx)}" cy="${n(y + dy)}" rx="${n(size * (0.6 + rand() * 0.5))}" ry="${n(size * (0.4 + rand() * 0.4))}"/>`;
      })
      .join('');
  }).join('');
}

export function globe(t) {
  const p = tokens.planet;
  const strip = lands(random(SEED));
  const body =
    `<defs><clipPath id="c"><circle r="${R}"/></clipPath>` +
    `<radialGradient id="o" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="${p.ocean}"/><stop offset="1" stop-color="${p.deep}"/></radialGradient>` +
    `<radialGradient id="s" cx="38%" cy="32%" r="80%"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient></defs>` +
    `<g transform="translate(${SIZE / 2} ${SIZE / 2}) rotate(${TILT})">` +
    `<circle r="${R}" fill="url(#o)"/>` +
    `<g clip-path="url(#c)"><g class="l" fill="${p.land}"><g transform="translate(${-R * 1.5} 0)">${strip}<g transform="translate(${LOOP} 0)">${strip}</g></g></g></g>` +
    `<circle r="${R}" fill="url(#s)"/>` +
    `<circle r="${R + 1.5}" fill="none" stroke="${p.air}" stroke-width="3" opacity=".6"/></g>`;
  const css =
    `.l{animation:l ${PERIOD}ms linear infinite}@keyframes l{to{transform:translateX(${-LOOP}px)}}` +
    `@media (prefers-reduced-motion:reduce){.l{animation:none}}`;
  // Mismo planeta en los dos temas: es un objeto, como el plato del ferrofluido.
  return svg({ width: SIZE, height: SIZE, t, title: LABEL, body, css, frame: false });
}

// `<title>` del SVG y `alt` del snippet (RNF-11).
export const LABEL = 'Planeta azul y verde que gira despacio';
export { LANDS, R, SIZE };
