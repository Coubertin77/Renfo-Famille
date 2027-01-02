const ink = '#14302c';
const accent = '#ff6b4a';
const teal = '#0f9d8e';

function svg(body) {
  return `<svg viewBox="0 0 240 160" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">
    <rect width="240" height="160" rx="18" fill="#eef7f4"/>
    ${body}
  </svg>`;
}

const figures = {
  tap_plank: svg(`
    <circle cx="58" cy="58" r="10" fill="${ink}"/>
    <path d="M68 62 L150 78 L198 70" stroke="${ink}" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path d="M92 70 L78 112" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M150 78 L168 112" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
    <path d="M40 118 H210" stroke="${teal}" stroke-width="4"/>
  `),
  mountain: svg(`
    <circle cx="62" cy="52" r="10" fill="${ink}"/>
    <path d="M72 58 L148 78" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M90 66 L70 112" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M148 78 L118 112" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
    <path d="M148 78 L188 112" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M40 118 H210" stroke="${teal}" stroke-width="4"/>
  `),
  dog: svg(`
    <circle cx="168" cy="78" r="10" fill="${ink}"/>
    <path d="M70 112 L118 52 L168 78" stroke="${ink}" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M118 52 L150 112" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
    <path d="M40 118 H210" stroke="${teal}" stroke-width="4"/>
  `),
  situp: svg(`
    <circle cx="78" cy="58" r="10" fill="${ink}"/>
    <path d="M86 66 L128 92 L176 108" stroke="${ink}" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path d="M128 92 L108 118" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
    <path d="M40 118 H210" stroke="${teal}" stroke-width="4"/>
  `),
  iso_push: svg(`
    <circle cx="70" cy="70" r="10" fill="${ink}"/>
    <path d="M80 74 L168 86" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M96 78 L88 112" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
    <path d="M168 86 L196 112" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M40 118 H210" stroke="${teal}" stroke-width="4"/>
  `),
  ecc_push: svg(`
    <circle cx="78" cy="78" r="10" fill="${ink}"/>
    <path d="M88 82 L170 96" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M104 86 L96 114" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M170 96 L198 114" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M118 48 L118 78" stroke="${accent}" stroke-width="5" marker-end="url(#a)"/>
    <path d="M40 118 H210" stroke="${teal}" stroke-width="4"/>
  `),
  dips: svg(`
    <rect x="48" y="78" width="70" height="10" rx="3" fill="${teal}"/>
    <circle cx="132" cy="52" r="10" fill="${ink}"/>
    <path d="M132 62 L132 96 L168 118" stroke="${ink}" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path d="M132 78 L96 86" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
  `),
  curl: svg(`
    <circle cx="120" cy="38" r="10" fill="${ink}"/>
    <path d="M120 48 L120 100" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M120 62 L86 92" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
    <path d="M120 62 L154 92" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M120 100 L100 132" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M120 100 L140 132" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
  `),
  pullover: svg(`
    <circle cx="70" cy="92" r="10" fill="${ink}"/>
    <path d="M80 92 H168" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M108 92 L108 58 L148 42" stroke="${accent}" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path d="M40 118 H210" stroke="${teal}" stroke-width="4"/>
  `),
  swing: svg(`
    <circle cx="118" cy="40" r="10" fill="${ink}"/>
    <path d="M118 50 L118 92" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M118 92 L96 128" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M118 92 L142 128" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M118 70 L168 58" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
    <circle cx="176" cy="54" r="8" fill="${accent}"/>
  `),
  single_squat: svg(`
    <circle cx="118" cy="36" r="10" fill="${ink}"/>
    <path d="M118 46 L118 86" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M118 86 L96 128" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
    <path d="M118 70 L156 78" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M118 86 L150 108" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
  `),
  lunge: svg(`
    <circle cx="108" cy="36" r="10" fill="${ink}"/>
    <path d="M108 46 L108 86" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M108 86 L78 128" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
    <path d="M108 86 L150 128" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M40 134 H210" stroke="${teal}" stroke-width="4"/>
  `),
  side_lunge: svg(`
    <circle cx="120" cy="36" r="10" fill="${ink}"/>
    <path d="M120 46 L120 84" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M120 84 L72 128" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
    <path d="M120 84 L168 128" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M40 134 H210" stroke="${teal}" stroke-width="4"/>
  `),
  plank: svg(`
    <circle cx="56" cy="70" r="10" fill="${ink}"/>
    <path d="M66 74 L188 86" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M86 78 L78 114" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
    <path d="M188 86 L206 114" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M40 118 H210" stroke="${teal}" stroke-width="4"/>
  `),
  deadlift: svg(`
    <circle cx="108" cy="40" r="10" fill="${ink}"/>
    <path d="M108 50 L118 92" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M118 92 L100 130" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M118 92 L140 130" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M112 70 L86 108" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
    <rect x="70" y="108" width="28" height="12" rx="3" fill="${accent}"/>
  `),
  gaze: svg(`
    <circle cx="120" cy="42" r="12" fill="${ink}"/>
    <path d="M120 54 L120 100" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M120 100 L100 134" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M120 100 L120 134" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
    <circle cx="176" cy="48" r="8" fill="${teal}"/>
    <path d="M132 42 H164" stroke="${teal}" stroke-width="4"/>
  `),
  feet: svg(`
    <ellipse cx="92" cy="108" rx="22" ry="10" fill="${teal}"/>
    <ellipse cx="148" cy="108" rx="22" ry="10" fill="${accent}"/>
    <circle cx="120" cy="42" r="12" fill="${ink}"/>
    <path d="M120 54 L120 96" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
  `),
  breath: svg(`
    <circle cx="120" cy="78" r="36" fill="none" stroke="${teal}" stroke-width="8"/>
    <circle cx="120" cy="78" r="18" fill="${accent}"/>
    <path d="M120 28 V48" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>
  `),
  walk: svg(`
    <circle cx="108" cy="36" r="10" fill="${ink}"/>
    <path d="M108 46 L112 88" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M112 88 L86 128" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M112 88 L146 120" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
    <path d="M40 134 H210" stroke="${teal}" stroke-width="4"/>
  `),
  iso_squat: svg(`
    <circle cx="120" cy="40" r="10" fill="${ink}"/>
    <path d="M120 50 L120 86" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M120 86 L92 124" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
    <path d="M120 86 L148 124" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
    <path d="M40 130 H210" stroke="${teal}" stroke-width="4"/>
  `),
  squat: svg(`
    <circle cx="120" cy="40" r="10" fill="${ink}"/>
    <path d="M120 50 L120 86" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M120 86 L92 124" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
    <path d="M120 86 L148 124" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M120 68 L92 78" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M120 68 L148 78" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M40 130 H210" stroke="${teal}" stroke-width="4"/>
  `),
  superman: svg(`
    <circle cx="58" cy="78" r="10" fill="${ink}"/>
    <path d="M68 80 H168" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M88 80 L70 58" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
    <path d="M168 80 L198 62" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
    <path d="M40 118 H210" stroke="${teal}" stroke-width="4"/>
  `),
  jump: svg(`
    <circle cx="120" cy="34" r="10" fill="${ink}"/>
    <path d="M120 44 L120 82" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M120 58 L92 42" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
    <path d="M120 58 L148 42" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
    <path d="M120 82 L100 112" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M120 82 L140 112" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M40 130 H210" stroke="${teal}" stroke-width="4"/>
  `),
  bird_dog: svg(`
    <circle cx="62" cy="62" r="10" fill="${ink}"/>
    <path d="M72 66 L150 78" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M92 70 L80 112" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M150 78 L176 112" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M92 70 L58 48" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
    <path d="M150 78 L198 58" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
    <path d="M40 118 H210" stroke="${teal}" stroke-width="4"/>
  `),
  wall_sit: svg(`
    <path d="M168 28 V128" stroke="${teal}" stroke-width="8" stroke-linecap="round"/>
    <circle cx="132" cy="48" r="10" fill="${ink}"/>
    <path d="M132 58 L132 88 L96 88" stroke="${ink}" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path d="M96 88 L96 124" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
    <path d="M40 130 H210" stroke="${teal}" stroke-width="4"/>
  `),
  ball: svg(`
    <circle cx="92" cy="38" r="10" fill="${ink}"/>
    <path d="M92 48 L92 86" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M92 86 L78 126" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M92 86 L138 70" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
    <path d="M92 64 L64 82" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M92 64 L124 86" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <circle cx="138" cy="108" r="13" fill="${teal}"/>
    <path d="M40 130 H210" stroke="${teal}" stroke-width="4"/>
  `),
  hamstring_plank: svg(`
    <circle cx="52" cy="78" r="10" fill="${ink}"/>
    <path d="M62 80 H150" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M88 80 L78 118" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M150 80 L176 118" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
    <path d="M150 80 L198 68" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <rect x="168" y="92" width="18" height="14" rx="3" fill="${teal}"/>
    <path d="M40 124 H210" stroke="${teal}" stroke-width="4"/>
  `),
  ball_plank: svg(`
    <circle cx="52" cy="70" r="10" fill="${ink}"/>
    <path d="M62 74 H158" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M86 74 L76 116" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M158 74 L176 116" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
    <circle cx="176" cy="116" r="12" fill="${teal}"/>
    <path d="M40 130 H210" stroke="${teal}" stroke-width="4"/>
  `),
  ball_wall: svg(`
    <path d="M188 28 V128" stroke="${teal}" stroke-width="8" stroke-linecap="round"/>
    <circle cx="108" cy="42" r="10" fill="${ink}"/>
    <path d="M108 52 L108 90" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M108 90 L92 126" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M108 90 L148 108" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
    <circle cx="168" cy="108" r="12" fill="${teal}"/>
    <path d="M40 130 H210" stroke="${teal}" stroke-width="4"/>
  `),
  picot: svg(`
    <circle cx="108" cy="36" r="10" fill="${ink}"/>
    <path d="M108 46 L108 82" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M108 82 L86 118" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M108 82 L138 108" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
    <path d="M108 60 L84 78" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M108 60 L132 78" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <circle cx="148" cy="118" r="13" fill="${teal}"/>
    <path d="M148 103 V97 M138 106 L134 100 M158 106 L162 100" stroke="${accent}" stroke-width="4" stroke-linecap="round"/>
    <path d="M40 136 H210" stroke="${teal}" stroke-width="4"/>
  `),
  toes: svg(`
    <circle cx="92" cy="36" r="10" fill="${ink}"/>
    <path d="M92 46 L92 84" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M92 84 L74 124" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M92 84 L128 124" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M128 124 H156" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
    <path d="M148 124 L156 112 M156 124 L166 114 M162 124 L172 118" stroke="${accent}" stroke-width="5" stroke-linecap="round"/>
    <path d="M92 60 L70 78" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M92 60 L114 78" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M40 136 H210" stroke="${teal}" stroke-width="4"/>
  `),
  default: svg(`
    <circle cx="120" cy="48" r="14" fill="${ink}"/>
    <path d="M120 62 L120 104" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M120 78 L92 100" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
    <path d="M120 78 L148 100" stroke="${teal}" stroke-width="8" stroke-linecap="round"/>
    <path d="M120 104 L102 136" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M120 104 L138 136" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
  `),
};

export const DIAGRAMS = [
  { id: 'tap_plank', label: 'Tap plank' },
  { id: 'mountain', label: 'Mountain climber' },
  { id: 'dog', label: 'Chien tête en bas' },
  { id: 'situp', label: 'Venir s’asseoir' },
  { id: 'iso_push', label: 'Pompes en iso' },
  { id: 'ecc_push', label: 'Pompes descente' },
  { id: 'dips', label: 'Dips' },
  { id: 'curl', label: 'Curl' },
  { id: 'pullover', label: 'Pull-over' },
  { id: 'swing', label: 'Swing' },
  { id: 'single_squat', label: 'Single squat' },
  { id: 'squat', label: 'Squat' },
  { id: 'lunge', label: 'Fentes' },
  { id: 'side_lunge', label: 'Fentes côté' },
  { id: 'plank', label: 'Planche' },
  { id: 'deadlift', label: 'Dead lift' },
  { id: 'superman', label: 'Superman' },
  { id: 'bird_dog', label: 'Bird dog' },
  { id: 'jump', label: 'Saut' },
  { id: 'wall_sit', label: 'Chaise' },
  { id: 'gaze', label: 'Regard stable' },
  { id: 'feet', label: 'Appuis' },
  { id: 'iso_squat', label: 'Iso squat' },
  { id: 'breath', label: 'Respiration' },
  { id: 'walk', label: 'Marche' },
  { id: 'ball', label: 'Balle' },
  { id: 'hamstring_plank', label: 'Planche ischio' },
  { id: 'ball_plank', label: 'Balle planche' },
  { id: 'ball_wall', label: 'Balle mur' },
  { id: 'picot', label: 'Balle picot' },
  { id: 'toes', label: 'Orteils' },
  { id: 'default', label: 'Silhouette' },
];

export function diagramSvg(key) {
  return figures[key] || figures.default;
}
