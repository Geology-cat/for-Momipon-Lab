/* ページで使う絵（すべてこのサイトのために描いた SVG）。 */
'use strict';

const FUR = '#26222f';
const LINE = '#4b4459';
const EYE = '#f7c93e';

const face = (cx, cy, look = 0, dy = 0) => `
  <g class="eyes">
    <ellipse cx="${cx - 14}" cy="${cy}" rx="8.2" ry="8.8" fill="${EYE}"/><ellipse cx="${cx + 14}" cy="${cy}" rx="8.2" ry="8.8" fill="${EYE}"/>
    <ellipse cx="${cx - 14 + look}" cy="${cy + dy}" rx="3.6" ry="6.6" fill="#17141d"/><ellipse cx="${cx + 14 + look}" cy="${cy + dy}" rx="3.6" ry="6.6" fill="#17141d"/>
    <circle cx="${cx - 12 + look}" cy="${cy - 3 + dy}" r="1.7" fill="#fff"/><circle cx="${cx + 16 + look}" cy="${cy - 3 + dy}" r="1.7" fill="#fff"/>
  </g>
  <path d="M${cx - 3} ${cy + 9.5}h6l-3 3.4z" fill="#d99aa0"/>
  <path d="M${cx} ${cy + 13}q-1 4-6 3.4M${cx} ${cy + 13}q1 4 6 3.4" fill="none" stroke="#8d8499" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M${cx - 25} ${cy + 9}l-14-2M${cx - 25} ${cy + 13}l-13 3M${cx + 25} ${cy + 9}l14-2M${cx + 25} ${cy + 13}l13 3" stroke="#8d8499" stroke-width="1.2" stroke-linecap="round"/>`;

const head = (cx, cy) => `
  <path d="M${cx - 32} ${cy - 2}L${cx - 31} ${cy - 34}q1-6 6-3l19 13zM${cx + 32} ${cy - 2}L${cx + 31} ${cy - 34}q-1-6-6-3l-19 13z" fill="${FUR}"/>
  <path d="M${cx - 26} ${cy - 16}l0-13 10 8zM${cx + 26} ${cy - 16}l0-13-10 8z" fill="#7a5563"/>
  <ellipse cx="${cx}" cy="${cy}" rx="35" ry="28" fill="${FUR}"/>`;

const svg = (w, h, body) =>
  `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true" focusable="false">${body}</svg>`;

/* 屋根の上でこちらを見ているねこ */
const sitting = svg(150, 160, `
  <path class="tail" d="M92 146C128 150 140 126 128 108c-6-9-1-18 8-17" fill="none" stroke="${FUR}" stroke-width="13" stroke-linecap="round"/>
  <path d="M60 58c-24 0-32 42-34 90q0 10 10 10h48q10 0 10-10c-2-48-10-90-34-90z" fill="${FUR}"/>
  <path d="M52 157v-34M68 157v-34" stroke="${LINE}" stroke-width="2" stroke-linecap="round"/>
  ${head(60, 48)}${face(60, 46)}`);

/* 箱から顔を出すねこ */
const peeking = svg(120, 74, `
  ${head(60, 44)}${face(60, 44, 1, -1.5)}
  <path d="M20 76q0-14 11-14t11 14zM78 76q0-14 11-14t11 14z" fill="${FUR}"/>
  <path d="M28 73v-5M34 73v-5M86 73v-5M92 73v-5" stroke="${LINE}" stroke-width="1.8" stroke-linecap="round"/>`);

/* 丸くなって眠るねこ */
const sleeping = svg(170, 84, `
  <path d="M34 84C4 84 14 18 92 18c50 0 78 30 72 54-2 9-9 12-20 12z" fill="${FUR}"/>
  <path d="M22 44l2-24q1-5 6-2l15 11zM78 44l-2-24q-1-5-6-2L55 29z" fill="${FUR}"/>
  <path d="M28 34l1-9 7 6zM72 34l-1-9-7 6z" fill="#7a5563"/>
  <ellipse cx="50" cy="55" rx="34" ry="28" fill="${FUR}"/>
  <path d="M28 55q6 6 13 0M59 55q6 6 13 0" fill="none" stroke="${EYE}" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M47 63h6l-3 3.2z" fill="#d99aa0"/>
  <path d="M156 72C140 80 108 79 84 73" fill="none" stroke="${LINE}" stroke-width="2.2" stroke-linecap="round"/>
  <path class="breath" d="M96 34q24-6 44 14" fill="none" stroke="${LINE}" stroke-width="2.2" stroke-linecap="round"/>`);

/* 荷車を押すねこ */
const porter = svg(300, 130, `
  <g><path class="tail" d="M30 74C8 70 6 46 20 34" fill="none" stroke="${FUR}" stroke-width="11" stroke-linecap="round"/>
  <path d="M28 66q0-18 24-18h40q18 0 18 20v22H28z" fill="${FUR}"/>
  <path d="M36 84v34M54 84v34M86 84v34M104 84v34" stroke="${FUR}" stroke-width="13" stroke-linecap="round"/>
  <path d="M45 98v20M95 98v20" stroke="${LINE}" stroke-width="1.6"/>
  ${head(108, 48)}${face(108, 48, 2)}</g>
  <path d="M136 80l26-4" stroke="#d9c3a0" stroke-width="6" stroke-linecap="round"/>
  <rect x="158" y="96" width="126" height="9" rx="4" fill="#7b5a42"/><path d="M162 100V70" stroke="#7b5a42" stroke-width="7" stroke-linecap="round"/>
  <rect x="172" y="44" width="58" height="52" rx="3" fill="#d8a868"/><path d="M196 44h11v18h-11z" fill="#ecd3a4"/>
  <rect x="234" y="62" width="44" height="34" rx="3" fill="#c79352"/><path d="M252 62h9v12h-9z" fill="#ecd3a4"/>
  <circle cx="184" cy="114" r="12" fill="#3a3342"/><circle cx="184" cy="114" r="4" fill="#d9c3a0"/>
  <circle cx="260" cy="114" r="12" fill="#3a3342"/><circle cx="260" cy="114" r="4" fill="#d9c3a0"/>`);

const mark = `<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
  <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" stroke-width="5"/>
  <path d="M22 60L24 26q1-5 5-2l13 10h16l13-10q4-3 5 2l2 34c0 14-12 22-28 22S22 74 22 60z" fill="currentColor"/>
  <ellipse cx="38" cy="56" rx="4" ry="5.5" fill="var(--mark-eye)"/><ellipse cx="62" cy="56" rx="4" ry="5.5" fill="var(--mark-eye)"/></svg>`;

const paw = `<svg viewBox="0 0 60 56" aria-hidden="true" focusable="false"><g fill="currentColor">
  <path d="M30 26c10 0 19 10 19 19 0 9-9 9-19 6-10 3-19 3-19-6 0-9 9-19 19-19z"/>
  <ellipse cx="8" cy="24" rx="6" ry="8" transform="rotate(-22 8 24)"/><ellipse cx="22" cy="11" rx="6.5" ry="9" transform="rotate(-6 22 11)"/>
  <ellipse cx="38" cy="11" rx="6.5" ry="9" transform="rotate(6 38 11)"/><ellipse cx="52" cy="24" rx="6" ry="8" transform="rotate(22 52 24)"/></g></svg>`;

/* 扉の中の景色。200×240 のアーチの中に描く。 */
const books = () => {
  const c = ['#1f4e6b', '#e2b765', '#8b9fab', '#2f5d43', '#b4584a', '#3f74ad', '#8ca13d', '#5a6470', '#237b7d'];
  let out = '', k = 0;
  for (const y of [96, 158, 220]) {
    let x = 12;
    while (x < 186) {
      const w = 11 + (k * 7) % 9, h = 36 + (k * 11) % 14;
      if (!(y === 158 && x > 86 && x < 170)) out += `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="1.5" fill="${c[k % c.length]}"/>`;
      x += w + 1.5; k++;
    }
    out += `<rect x="0" y="${y}" width="200" height="8" fill="#7b5a42"/>`;
  }
  return `<rect width="200" height="240" fill="#4a3730"/>${out}
    <g transform="translate(86 116) scale(.5)">${sleeping.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`;
};
const moon = () => `<rect width="200" height="240" fill="#1f2b52"/>
  <circle cx="100" cy="128" r="74" fill="#f3e6bd"/>
  <g fill="#d8c592"><ellipse cx="80" cy="90" rx="21" ry="17"/><ellipse cx="54" cy="122" rx="15" ry="29"/><ellipse cx="119" cy="93" rx="13" ry="11"/>
  <ellipse cx="133" cy="118" rx="16" ry="12"/><ellipse cx="161" cy="106" rx="6" ry="9"/><ellipse cx="139" cy="147" rx="8" ry="8"/><ellipse cx="82" cy="153" rx="15" ry="11"/></g>
  <g fill="#fbf3d6" stroke="#bda873" stroke-width="2"><circle cx="89" cy="180" r="7"/><circle cx="75" cy="117" r="5"/></g>
  <g stroke="#26222f" stroke-width="1.6" fill="none"><path d="M93 185l24 17M139 147l16 14M75 112l-18-52"/></g>
  <g fill="#fffaf0"><rect x="114" y="196" width="48" height="19" rx="3"/><rect x="128" y="160" width="64" height="19" rx="3"/><rect x="20" y="42" width="84" height="19" rx="3"/></g>
  <g font-size="12" font-weight="700" fill="#26222f" text-anchor="middle"><text x="138" y="210">ティコ</text><text x="160" y="174">神酒の海</text><text x="62" y="56">コペルニクス</text></g>`;
const weather = () => `<rect width="200" height="240" fill="#2c4a7c"/><rect y="150" width="200" height="90" fill="#3d6296"/>
  <g fill="#fff3c4"><circle cx="40" cy="78" r="2.500"/><circle cx="66" cy="46" r="2"/><circle cx="100" cy="66" r="3"/><circle cx="92" cy="28" r="2"/><circle cx="30" cy="116" r="2"/><circle cx="172" cy="112" r="2.500"/><circle cx="124" cy="108" r="2"/></g>
  <path d="M152 50a24 24 0 1 0 14 36 20 20 0 0 1-14-36z" fill="#f7d873"/>
  <path d="M28 168q0-20 21-20 7-20 29-16 20 2 22 19 20-2 22 17z" fill="#eef3fa"/>
  <path d="M112 190q0-15 16-15 6-14 21-11 15 2 16 14 15 0 16 12z" fill="#c9d8ea"/>
  <path d="M0 240v-20q50-22 100-8t100-4v32z" fill="#233455"/>
  <g transform="translate(58 176) scale(.4)">${sitting.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`;

/* 扉まわりのレンガのアーチ */
const door = (scene) => {
  const inside = { books, moon, weather }[scene];
  if (!inside) throw new Error('扉の絵 scene は books / moon / weather のどれかにしてください: ' + scene);
  let ring = '';
  for (let i = 0; i <= 16; i++) {
    const a = Math.PI - (Math.PI * i) / 16;
    const p = (r) => `${(124 + r * Math.cos(a)).toFixed(1)} ${(124 - r * Math.sin(a)).toFixed(1)}`;
    ring += `<path d="M${p(100)}L${p(122)}"/>`;
  }
  for (let y = 124; y <= 264; y += 14) ring += `<path d="M2 ${y}h22M224 ${y}h22"/>`;
  return `<svg viewBox="0 0 248 268" aria-hidden="true" focusable="false">
    <defs><clipPath id="arch-${scene}"><path d="M0 240V100a100 100 0 0 1 200 0v140z"/></clipPath></defs>
    <path d="M2 266V124a122 122 0 0 1 244 0v142z" fill="#c9705a"/>
    <g stroke="#f0d6c2" stroke-width="2">${ring}</g>
    <path d="M112 1h24l-4 26h-16z" fill="#f2e3cc"/>
    <g transform="translate(24 24)"><g clip-path="url(#arch-${scene})">${inside()}</g>
    <path d="M0 240V100a100 100 0 0 1 200 0v140z" fill="none" stroke="#3b2a2a" stroke-width="5"/></g>
    <rect x="12" y="258" width="224" height="10" rx="2" fill="#f2e3cc"/></svg>`;
};

const cat = (kind, cls) =>
  `<span class="cat ${cls}" aria-hidden="true">${{ sitting, peeking, sleeping, porter }[kind]}</span>`;

module.exports = { cat, door, mark, paw, scenes: ['books', 'moon', 'weather'] };
