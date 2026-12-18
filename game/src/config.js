// EMBERFALL DUEL — shared constants: canvas, suits, palette, layout.
// v4 final overhaul: festival-night stage, rival mask left, giant readable cards.
'use strict';
const W = 1280, H = 720;
// Four original suits, told apart by colour AND shape. Saturated on cream.
const SUITS = [
  { id: 'ember', name: 'Ember', color: '#ff4d00', dark: '#b32d00', light: '#ffb08a', shape: 'flame' },
  { id: 'tide',  name: 'Tide',  color: '#0091ea', dark: '#01579b', light: '#8fd8ff', shape: 'wave' },
  { id: 'thorn', name: 'Thorn', color: '#00c853', dark: '#00701f', light: '#8ff0ae', shape: 'leaf' },
  { id: 'star',  name: 'Star',  color: '#ffab00', dark: '#a66a00', light: '#ffe082', shape: 'spark' },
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
const CARD_W = 150, CARD_H = 210;      // player hand cards: giant cream slabs
const ARENA_W = 168, ARENA_H = 235;    // trick arena cards: giant clash size
const ARENA_Y = 378;                   // arena centre line (fully on stage)
const ARENA_PX = 528, ARENA_RX = 752;  // arena card centres (player / rival)
const BACK_W = 88, BACK_H = 123;       // rival hand backs, visible centre-top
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
