// EMBERFALL DUEL — shared constants: canvas, suits, palette, layout.
// v3 overhaul: full-bleed table, no side panels, giant cards everywhere.
'use strict';
const W = 1280, H = 720;
// Four original suits, told apart by colour AND shape. Colours pop on cream.
const SUITS = [
  { id: 'ember', name: 'Ember', color: '#ff5a1f', dark: '#a82e04', light: '#ffc49a', shape: 'flame' },
  { id: 'tide',  name: 'Tide',  color: '#0f8fe0', dark: '#075a92', light: '#a5e0ff', shape: 'wave' },
  { id: 'thorn', name: 'Thorn', color: '#22b84f', dark: '#0d6e2c', light: '#a9f0ba', shape: 'leaf' },
  { id: 'star',  name: 'Star',  color: '#ffb400', dark: '#96690a', light: '#ffe79a', shape: 'spark' },
];
const SUIT_BY_ID = Object.fromEntries(SUITS.map(s => [s.id, s]));
// 6 power-card types, 2 copies each = 12 power cards in the 52-card deck.
const POWERS = [
  { id: 'reverse', name: 'REVERSE', icon: '⇅', color: '#9b3fd4', text: 'Low card wins' },
  { id: 'steal',   name: 'STEAL',   icon: '✦', color: '#e03a2f', text: 'Snatch the trick' },
  { id: 'shield',  name: 'SHIELD',  icon: '⛨', color: '#1f7fd0', text: 'Block all damage' },
  { id: 'double',  name: 'DOUBLE',  icon: '×2', color: '#e08a00', text: 'Double damage' },
  { id: 'peek',    name: 'PEEK',    icon: '◉', color: '#0da58c', text: 'See rival hand' },
  { id: 'wild',    name: 'WILD',    icon: '★', color: '#c2189e', text: 'Trump 10' },
];
const POWER_BY_ID = Object.fromEntries(POWERS.map(p => [p.id, p]));
const MODES = [
  { id: 'campaign', name: 'CAMPAIGN', desc: 'Climb the ladder of 8 keepers' },
  { id: 'quick',    name: 'QUICK DUEL', desc: 'One duel, random rival' },
  { id: 'tourney',  name: 'TOURNAMENT', desc: 'Bracket of 8, winner takes all' },
  { id: 'endless',  name: 'ENDLESS TABLE', desc: 'Streak until your lantern dies' },
];
const MEDALS = ['First Flame','Trickster','Combo x4','Trump Tamer','Power Play','Untouchable',
  'Ladder Climber','Bracket Winner','Night Owl','Full Lantern','Comeback','Lantern Lord'];
const HAND_SIZE = 6;
const START_OIL = 40;
const CARD_W = 168, CARD_H = 235;      // player hand cards: GIANT, full-width fan
const ARENA_W = 192, ARENA_H = 269;    // trick arena cards: giant clash size
const ARENA_Y = 356;                   // arena centre line
const ARENA_PX = 516, ARENA_RX = 764;  // arena card centres (player / rival)
const BACK_W = 100, BACK_H = 140;      // rival hand backs fanned behind rival
const FONT = '"Trebuchet MS", "Segoe UI", sans-serif';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function text(ctx, str, x, y, size, color, align = 'center', weight = 'bold') {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}
function textShadow(ctx, str, x, y, size, color, align = 'center') {
  ctx.font = `bold ${size}px ${FONT}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(60,25,0,0.55)';
  ctx.fillText(str, x + 3, y + 3);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}
