// EMBERFALL DUEL — shared constants: canvas, suits, palette, layout.
'use strict';
const W = 1280, H = 720;
// Four original suits, told apart by colour AND shape.
const SUITS = [
  { id: 'ember', name: 'Ember', color: '#e64a1e', dark: '#8f2408', light: '#ffb37a', shape: 'flame' },
  { id: 'tide',  name: 'Tide',  color: '#1478c8', dark: '#0a4476', light: '#9fd8ff', shape: 'wave' },
  { id: 'thorn', name: 'Thorn', color: '#2e9e4f', dark: '#145c2a', light: '#a8e6b0', shape: 'leaf' },
  { id: 'star',  name: 'Star',  color: '#d9a012', dark: '#7a5804', light: '#ffe89a', shape: 'spark' },
];
const SUIT_BY_ID = Object.fromEntries(SUITS.map(s => [s.id, s]));
// 6 power-card types, 2 copies each = 12 power cards in the 52-card deck.
const POWERS = [
  { id: 'reverse', name: 'REVERSE', icon: '⇅', color: '#8e44ad', text: 'Low card wins' },
  { id: 'steal',   name: 'STEAL',   icon: '✦', color: '#c0392b', text: 'Snatch the trick' },
  { id: 'shield',  name: 'SHIELD',  icon: '⛨', color: '#2471a3', text: 'Block all damage' },
  { id: 'double',  name: 'DOUBLE',  icon: '×2', color: '#b9770e', text: 'Double damage' },
  { id: 'peek',    name: 'PEEK',    icon: '◉', color: '#117a65', text: 'See rival hand' },
  { id: 'wild',    name: 'WILD',    icon: '★', color: '#7d3c98', text: 'Trump 10' },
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
const CARD_W = 118, CARD_H = 164;      // player hand cards: LARGE, thumbnail-legible
const ARENA_W = 150, ARENA_H = 208;    // trick arena cards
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
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillText(str, x + 3, y + 3);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}
