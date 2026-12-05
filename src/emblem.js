// Emblemas (widget decorativo): íconos chicos y animados para poner junto a un
// título del README, en lugar de un emoji (un emoji es texto y no se anima).
// Sin datos. Cada uno se mueve poco y con pausas largas: casi todo el ciclo está
// quieto y el gesto dura un instante, para no competir con el texto. Mismo dibujo
// en los dos temas: son objetos, como el planeta. Con reduced-motion se quedan en
// su pose de reposo, que es el primer cuadro.
// Cada gesto gira o mueve un grupo alrededor de su origen local: el `translate`
// de afuera pone ese origen en el pivote (la base del brote, la bisagra de la tapa).
import tokens from './tokens.json' with { type: 'json' };
import { svg } from './svg.js';

const SIZE = 64;
const c = tokens.emblems;

// Cada emblema: dibujo y CSS. Los keyframes dejan quieto la mayor parte del ciclo.
const EMBLEMS = {
  telescope: {
    label: 'Telescopio que se inclina un poco, como buscando algo',
    body:
      `<g stroke="${c.metal}" stroke-width="3" stroke-linecap="round"><path d="M32 38L22 58M32 38L42 58M32 38V58"/></g>` +
      `<g transform="translate(32 36)"><g class="a">` +
      `<rect x="-22" y="-7" width="40" height="12" rx="3" transform="rotate(-25)" fill="${c.blue}"/>` +
      `<rect x="14" y="-9" width="8" height="16" rx="2" transform="rotate(-25)" fill="${c.ink}"/>` +
      `<circle cx="0" cy="0" r="4" fill="${c.metal}"/></g></g>`,
    css: `.a{animation:a 9s ease-in-out infinite}@keyframes a{0%,70%,100%{transform:rotate(0)}80%,88%{transform:rotate(-9deg)}}`,
  },
  sprout: {
    label: 'Brote que se mece y despliega una hoja nueva',
    body:
      `<path d="M14 58H50" stroke="${c.soil}" stroke-width="4" stroke-linecap="round"/>` +
      `<g transform="translate(32 57)"><g class="a">` +
      `<path d="M0 0C0 -14 0 -24 2 -34" fill="none" stroke="${c.green}" stroke-width="3.5" stroke-linecap="round"/>` +
      `<path d="M1 -22C-10 -24 -18 -32 -18 -40C-8 -40 0 -32 1 -22Z" fill="${c.green}"/>` +
      `<g transform="translate(2 -32)"><path class="b" d="M0 0C10 -2 18 -10 18 -18C8 -18 0 -10 0 0Z" fill="${c.leaf}"/></g>` +
      `</g></g>`,
    css:
      `.a{animation:a 6s ease-in-out infinite}@keyframes a{0%,100%{transform:rotate(0)}30%{transform:rotate(3deg)}70%{transform:rotate(-3deg)}}` +
      `.b{animation:b 10s ease-out infinite}@keyframes b{0%,60%{transform:scale(1)}66%{transform:scale(.4)}80%,100%{transform:scale(1)}}`,
  },
  abacus: {
    label: 'Ábaco con una cuenta que se desliza de un lado a otro',
    body:
      `<rect x="8" y="10" width="48" height="44" rx="3" fill="none" stroke="${c.wood}" stroke-width="4"/>` +
      `<g stroke="${c.metal}" stroke-width="2"><path d="M10 22H54M10 32H54M10 42H54"/></g>` +
      `<circle cx="17" cy="22" r="4.5" fill="${c.red}"/><circle cx="26" cy="22" r="4.5" fill="${c.red}"/>` +
      `<circle cx="38" cy="32" r="4.5" fill="${c.amber}"/><circle cx="47" cy="32" r="4.5" fill="${c.amber}"/>` +
      `<circle cx="17" cy="42" r="4.5" fill="${c.teal}"/>` +
      `<g transform="translate(26 42)"><circle class="a" r="4.5" fill="${c.teal}"/></g>`,
    css: `.a{animation:a 8s ease-in-out infinite}@keyframes a{0%,55%,100%{transform:translateX(0)}65%,90%{transform:translateX(21px)}}`,
  },
  mailbox: {
    label: 'Buzón que levanta su banderita',
    body:
      `<path d="M32 40V58" stroke="${c.metal}" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="M14 40V26A10 10 0 0 1 34 26V40Z" fill="${c.blue}"/><path d="M24 16H42A10 10 0 0 1 52 26V40H34V26A10 10 0 0 0 24 16Z" fill="${c.ink}"/>` +
      `<g transform="translate(46 34)"><g class="a" transform="rotate(90)"><path d="M0 0V-16" stroke="${c.metal}" stroke-width="2.5"/><path d="M0 -16H8V-10H0Z" fill="${c.red}"/></g></g>`,
    css: `.a{animation:a 9s ease-in-out infinite}@keyframes a{0%,62%,100%{transform:rotate(90deg)}70%,90%{transform:rotate(0)}}`,
  },
  toolbox: {
    label: 'Caja de herramientas que entreabre la tapa',
    body:
      `<rect x="10" y="30" width="44" height="24" rx="3" fill="${c.red}"/>` +
      `<path d="M10 40H54" stroke="${c.ink}" stroke-width="2"/>` +
      `<g transform="translate(10 30)"><g class="a">` +
      `<rect x="0" y="-8" width="44" height="8" rx="2" fill="${c.redDark}"/>` +
      `<path d="M16 -8V-14H28V-8" fill="none" stroke="${c.metal}" stroke-width="3"/></g></g>`,
    css: `.a{animation:a 10s ease-in-out infinite}@keyframes a{0%,72%,100%{transform:rotate(0)}78%,86%{transform:rotate(-16deg)}}`,
  },
};

export const NAMES = Object.keys(EMBLEMS);
export const label = (name) => EMBLEMS[name].label;

export function emblem(name, t) {
  const e = EMBLEMS[name];
  const css = e.css + `@media (prefers-reduced-motion:reduce){.a,.b{animation:none}}`;
  return svg({ width: SIZE, height: SIZE, t, title: e.label, body: e.body, css, frame: false });
}

export { SIZE };
