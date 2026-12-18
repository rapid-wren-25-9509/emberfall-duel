// EMBERFALL DUEL — game state, duel flow, input, animation loop, staged shots.
'use strict';
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let seed = 1234567;
function rng() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
const G = {
  screen: 'title', mode: 'campaign', modeName: 'CAMPAIGN',
  mouse: { x: 0, y: 0 }, buttons: [], muted: false,
  score: 0, best: +(localStorage.getItem('emberfall-best') || 0),
  beaten: JSON.parse(localStorage.getItem('emberfall-beaten') || '[]'),
  medals: JSON.parse(localStorage.getItem('emberfall-medals') || '[]'),
  rivalIdx: 0, rival: RIVALS[0], duelNo: 1, trickNo: 1,
  trump: 'ember', deck: [], playerHand: [], rivalHand: [],
  playerOil: START_OIL, rivalOil: 30, playerOilMax: START_OIL, rivalOilMax: 30,
  phase: 'await', phaseT: 0, playerCard: null, rivalCard: null,
  combo: 0, bestCombo: 0, tricksWon: 0, tricksLost: 0, history: [], playedHistory: [],
  intent: { icon: '?', label: 'watching you' }, rivalMood: 'idle', moodT: 0,
  callout: '', calloutT: 0, calloutColor: '#ffd94d', calloutQueue: [],
  particles: [], flyers: [], peekT: 0, shake: 0, hasNext: false,
  tourneyStage: 0, endlessStreak: 0, hoverCard: -1, time: 0,
};
while (G.beaten.length < 8) G.beaten.push(false);
while (G.medals.length < 12) G.medals.push(false);
function save() {
  localStorage.setItem('emberfall-best', String(G.best));
  localStorage.setItem('emberfall-beaten', JSON.stringify(G.beaten));
  localStorage.setItem('emberfall-medals', JSON.stringify(G.medals));
}
function unlockMedal(i) { if (!G.medals[i]) { G.medals[i] = true; save(); } }
function callout(str, color = '#ffd94d') { G.calloutQueue.push({ str, color }); }
function burst(x, y, color, n = 26) {
  for (let i = 0; i < n; i++) {
    const a = rng() * Math.PI * 2, sp = 60 + rng() * 260;
    G.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 90,
      r: 2.5 + rng() * 4, life: 0.9, maxLife: 0.9, color });
  }
}
function startMode(mode) {
  G.mode = mode;
  G.modeName = MODES.find(m => m.id === mode).name;
  G.score = 0; G.duelNo = 1; G.endlessStreak = 0; G.tourneyStage = 0;
  if (mode === 'campaign') G.rivalIdx = Math.max(0, G.beaten.findIndex(b => !b));
  else if (mode === 'quick') G.rivalIdx = Math.floor(rng() * 8);
  else if (mode === 'tourney') { G.rivalIdx = [1, 4, 7][0]; G.screen = 'bracket'; return; }
  else G.rivalIdx = 0;
  startDuel();
}
function startDuel(keepOil = false) {
  G.rival = RIVALS[G.rivalIdx];
  G.trump = SUITS[Math.floor(rng() * 4)].id;
  G.deck = buildDeck(rng);
  G.playerHand = G.deck.splice(0, HAND_SIZE);
  G.rivalHand = G.deck.splice(0, HAND_SIZE);
  if (!keepOil) { G.playerOil = START_OIL; G.playerOilMax = START_OIL; }
  G.rivalOil = G.rival.oil; G.rivalOilMax = G.rival.oil;
  G.trickNo = 1; G.combo = 0; G.bestCombo = 0;
  G.tricksWon = 0; G.tricksLost = 0; G.history = []; G.playedHistory = [];
  G.phase = 'await'; G.playerCard = null; G.rivalCard = null;
  G.rivalMood = 'idle'; G.peekT = 0; G.screen = 'duel';
  G.intent = rivalIntent(G.rivalHand, G.trump, G.rival, rng);
  callout(`DUEL ${G.duelNo}: ${G.rival.name.split(' ').slice(-1)[0].toUpperCase()}!`);
  AudioSys.deal();
}
function handPos(i, n) {
  const spacing = 112;
  const x = 640 + (i - (n - 1) / 2) * spacing;
  const lift = G.hoverCard === i && G.phase === 'await' ? 26 : 0;
  return { x, y: 594 - lift, rot: (i - (n - 1) / 2) * 0.045 };
}
function playPlayerCard(i) {
  if (G.phase !== 'await' || i < 0 || i >= G.playerHand.length) return;
  const card = G.playerHand.splice(i, 1)[0];
  G.playerCard = card;
  G.playedHistory.push(card);
  const p = handPos(i, G.playerHand.length + 1);
  G.flyers.push({ card, x: p.x, y: p.y, tx: 545, ty: 356, t: 0, faceUp: true, w: CARD_W, h: CARD_H, tw: ARENA_W, th: ARENA_H });
  G.phase = 'rivalThink'; G.phaseT = 0.85;
  AudioSys.snap();
  if (card.kind === 'power') { AudioSys.power(); callout(POWER_BY_ID[card.power].name + '!', '#e8b4ff'); unlockMedal(4); }
  if (card.kind === 'power' && card.power === 'peek') G.peekT = 4;
}
function rivalPlay() {
  const i = rivalChoose(G.rivalHand, G.playerCard, G.trump, G.rival, rng);
  const card = G.rivalHand.splice(i, 1)[0];
  G.rivalCard = card;
  const bx = 640 + (i - 2.5) * 74;
  G.flyers.push({ card, x: bx, y: 128, tx: 735, ty: 356, t: 0, faceUp: false, flipAt: 0.45, w: 64, h: 90, tw: ARENA_W, th: ARENA_H });
  G.phase = 'resolve'; G.phaseT = 1.55;
  AudioSys.flip();
  if (card.kind === 'power' && card.power === 'peek') callout('RIVAL PEEKS!', '#9fd8ff');
}
function resolveCurrentTrick() {
  const res = resolveTrick(G.playerCard, G.rivalCard, G.trump);
  G.history.push(res.winner);
  for (const note of res.notes) if (!['PEEK!', 'RIVAL PEEKS!'].includes(note)) callout(note, '#e8b4ff');
  if (res.winner === 'player') {
    G.combo++; G.bestCombo = Math.max(G.bestCombo, G.combo);
    G.tricksWon++;
    let dmg = res.damage + Math.max(0, G.combo - 1) * 2;
    const comboHit = detectCombo(G.playedHistory);
    if (comboHit) { dmg += comboHit.bonus; callout(comboHit.name, '#7be495'); }
    G.rivalOil -= dmg;
    G.score += dmg * 10 * Math.max(1, G.combo);
    callout(G.combo > 1 ? `TRICK WON! COMBO x${G.combo}` : 'TRICK WON!', '#ffd94d');
    G.rivalMood = 'hurt'; G.moodT = 1.4;
    burst(735, 356, '#ffb347', 30);
    AudioSys.win(G.combo);
    if (G.combo >= 4) unlockMedal(2);
    if (G.playerCard.kind === 'suit' && G.playerCard.suit === G.trump) unlockMedal(3);
    unlockMedal(0);
  } else if (res.winner === 'rival') {
    G.combo = 0; G.tricksLost++;
    G.playerOil -= res.damage;
    callout('TRICK LOST!', '#ff9a8a');
    G.rivalMood = 'happy'; G.moodT = 1.4;
    G.shake = 0.35;
    burst(545, 356, '#9fd8ff', 20);
    AudioSys.lose();
  } else {
    callout('TIED TRICK!', '#ffe3b3');
    AudioSys.flip();
  }
  G.best = Math.max(G.best, G.score); save();
  G.phase = 'collect'; G.phaseT = 0.75;
}
function afterTrick() {
  G.playerCard = null; G.rivalCard = null;
  if (G.rivalOil <= 0) return endDuel(true);
  if (G.playerOil <= 0) return endDuel(false);
  // draw back up; reshuffle discards when deck runs dry
  while (G.playerHand.length < HAND_SIZE || G.rivalHand.length < HAND_SIZE) {
    if (!G.deck.length) G.deck = buildDeck(rng);
    if (G.playerHand.length < HAND_SIZE) G.playerHand.push(G.deck.pop());
    if (G.rivalHand.length < HAND_SIZE) G.rivalHand.push(G.deck.pop());
  }
  G.trickNo++;
  G.phase = 'await';
  G.intent = rivalIntent(G.rivalHand, G.trump, G.rival, rng);
  AudioSys.deal();
}
function endDuel(won) {
  G.screen = won ? 'win' : 'loss';
  G.rivalMood = won ? 'defeated' : 'happy';
  if (won) {
    G.beaten[G.rivalIdx] = true;
    G.score += 500 + Math.max(0, Math.round(G.playerOil)) * 10;
    if (G.playerOil >= START_OIL) unlockMedal(5);
    if (G.playerOil <= 8) unlockMedal(10);
    if (G.beaten.filter(Boolean).length >= 4) unlockMedal(6);
    if (G.beaten.every(Boolean)) unlockMedal(11);
    if (G.mode === 'tourney' && G.tourneyStage >= 2) unlockMedal(7);
    if (G.mode === 'endless') { G.endlessStreak++; if (G.endlessStreak >= 3) unlockMedal(8); }
    AudioSys.fanfare();
    burst(640, 300, '#ffd94d', 70);
  } else AudioSys.dirge();
  G.best = Math.max(G.best, G.score); save();
  G.hasNext = (G.mode === 'campaign' && G.rivalIdx < 7) ||
    (G.mode === 'tourney' && G.tourneyStage < 2) || G.mode === 'endless';
}
function nextDuel() {
  G.duelNo++;
  if (G.mode === 'campaign') G.rivalIdx = Math.min(7, G.rivalIdx + 1);
  else if (G.mode === 'tourney') { G.tourneyStage++; G.rivalIdx = [1, 4, 7][G.tourneyStage]; G.screen = 'bracket'; return; }
  else if (G.mode === 'endless') {
    G.rivalIdx = Math.min(7, G.endlessStreak);
    G.playerOil = Math.min(G.playerOilMax, G.playerOil + 15);
    startDuel(true); return;
  } else G.rivalIdx = Math.floor(rng() * 8);
  startDuel();
}
// ---------- drawing the duel ----------
function drawDuel(t) {
  drawTavern(ctx, t);
  drawTopBar(ctx, G);
  drawRivalPanel(ctx, G, t);
  drawRightPanel(ctx, G);
  // rival hand backs (or faces while peeked)
  const rn = G.rivalHand.length;
  for (let i = 0; i < rn; i++) {
    const x = 640 + (i - (rn - 1) / 2) * 74, y = 120;
    if (G.peekT > 0) drawCardFace(ctx, G.rivalHand[i], x, y, 64, 90, { trump: G.rivalHand[i].kind === 'suit' && G.rivalHand[i].suit === G.trump });
    else drawCardBack(ctx, x, y, 64, 90, (i - (rn - 1) / 2) * 0.05);
  }
  if (G.peekT > 0) text(ctx, '👁 PEEKED!', 640, 74, 16, '#9fd8ff');
  // lantern bars
  drawLanternBar(ctx, 380, 190, 430, G.rivalOil / G.rivalOilMax,
    `${G.rival.name.split(' ').slice(-1)[0].toUpperCase()} LANTERN  ${Math.max(0, Math.ceil(G.rivalOil))}/${G.rivalOilMax}`, '#e64a1e');
  // arena slots
  for (const [x, label] of [[545, 'YOUR CARD'], [735, 'RIVAL CARD']]) {
    rr(ctx, x - ARENA_W / 2, 356 - ARENA_H / 2, ARENA_W, ARENA_H, 14);
    ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fill();
    ctx.lineWidth = 2.5; ctx.setLineDash([8, 7]); ctx.strokeStyle = 'rgba(255,217,77,0.55)'; ctx.stroke();
    ctx.setLineDash([]);
  }
  // VS badge
  ctx.beginPath(); ctx.arc(640, 356, 30, 0, Math.PI * 2);
  ctx.fillStyle = '#7b241c'; ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = '#ffd94d'; ctx.stroke();
  textShadow(ctx, 'VS', 640, 357, 26, '#ffd94d');
  const flying = new Set(G.flyers.map(f => f.card));
  if (G.playerCard && !flying.has(G.playerCard))
    drawCardFace(ctx, G.playerCard, 545, 356, ARENA_W, ARENA_H,
      { trump: G.playerCard.kind === 'suit' && G.playerCard.suit === G.trump });
  if (G.rivalCard && !flying.has(G.rivalCard))
    drawCardFace(ctx, G.rivalCard, 735, 356, ARENA_W, ARENA_H,
      { trump: G.rivalCard.kind === 'suit' && G.rivalCard.suit === G.trump });
  // player lantern + prompt
  drawLanternBar(ctx, 380, 500, 430, G.playerOil / G.playerOilMax,
    `YOUR LANTERN  ${Math.max(0, Math.ceil(G.playerOil))}/${G.playerOilMax}`, '#2e9e4f');
  if (G.phase === 'await')
    textShadow(ctx, '▼ pick a card ▼', 640, 530, 19, '#ffd94d');
  // player hand fan
  const n = G.playerHand.length;
  G.playerHand.forEach((card, i) => {
    const p = handPos(i, n);
    drawCardFace(ctx, card, p.x, p.y, CARD_W, CARD_H, {
      rot: p.rot, glow: G.hoverCard === i && G.phase === 'await',
      trump: card.kind === 'suit' && card.suit === G.trump,
      dim: G.phase !== 'await',
    });
  });
  // flyers (sliding / flipping cards)
  for (const f of G.flyers) {
    const e = 1 - Math.pow(1 - f.t, 3);
    const x = lerp(f.x, f.tx, e), y = lerp(f.y, f.ty, e) - Math.sin(e * Math.PI) * 46;
    const w = lerp(f.w, f.tw, e), h = lerp(f.h, f.th, e);
    const faceUp = f.faceUp || f.t >= (f.flipAt || 2);
    const flipSquash = f.flipAt && Math.abs(f.t - f.flipAt) < 0.16
      ? Math.abs(f.t - f.flipAt) / 0.16 : 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(Math.max(0.08, flipSquash), 1); ctx.translate(-x, -y);
    if (faceUp) drawCardFace(ctx, f.card, x, y, w, h, { trump: f.card.kind === 'suit' && f.card.suit === G.trump });
    else drawCardBack(ctx, x, y, w, h);
    ctx.restore();
  }
  drawParticles(ctx, G);
  drawCallout(ctx, G, t);
}
// ---------- main loop ----------
let lastTs = 0;
function frame(ts) {
  const dt = Math.min(0.25, (ts - lastTs) / 1000 || 0.016);
  lastTs = ts;
  G.time += dt;
  G.buttons = [];
  // callout queue
  if (G.calloutT > 0) G.calloutT -= dt;
  else if (G.calloutQueue.length) {
    const c = G.calloutQueue.shift();
    G.callout = c.str; G.calloutColor = c.color; G.calloutT = 1.6;
  }
  if (G.moodT > 0) { G.moodT -= dt; if (G.moodT <= 0 && G.screen === 'duel') G.rivalMood = 'idle'; }
  if (G.peekT > 0) G.peekT -= dt;
  if (G.shake > 0) G.shake -= dt;
  for (const f of G.flyers) f.t = Math.min(1, f.t + dt / 0.42);
  G.flyers = G.flyers.filter(f => f.t < 1);
  for (const p of G.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 320 * dt; p.life -= dt;
  }
  G.particles = G.particles.filter(p => p.life > 0);
  if (G.screen === 'duel') {
    if (G.phase === 'rivalThink') { G.phaseT -= dt; if (G.phaseT <= 0) rivalPlay(); }
    else if (G.phase === 'resolve') { G.phaseT -= dt; if (G.phaseT <= 0) resolveCurrentTrick(); }
    else if (G.phase === 'collect') { G.phaseT -= dt; if (G.phaseT <= 0) afterTrick(); }
  }
  ctx.save();
  if (G.shake > 0) ctx.translate((rng() - 0.5) * 14 * G.shake, (rng() - 0.5) * 10 * G.shake);
  if (G.screen === 'title') drawTitle(ctx, G, G.time);
  else if (G.screen === 'bracket') drawBracket(ctx, G, G.time);
  else if (G.screen === 'duel') drawDuel(G.time);
  else drawEndScreen(ctx, G, G.time, G.screen === 'win');
  ctx.restore();
  requestAnimationFrame(frame);
}
function resize() {
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.width = W; canvas.height = H;
  canvas.style.width = W * scale + 'px';
  canvas.style.height = H * scale + 'px';
  canvas.style.left = (innerWidth - W * scale) / 2 + 'px';
  canvas.style.top = (innerHeight - H * scale) / 2 + 'px';
}
addEventListener('resize', resize); resize();
function toGame(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
}
canvas.addEventListener('pointermove', e => {
  G.mouse = toGame(e);
  G.hoverCard = -1;
  if (G.screen === 'duel' && G.phase === 'await') {
    const n = G.playerHand.length;
    for (let i = n - 1; i >= 0; i--) {
      const p = handPos(i, n);
      if (Math.abs(G.mouse.x - p.x) <= CARD_W / 2 && Math.abs(G.mouse.y - p.y) <= CARD_H / 2) { G.hoverCard = i; break; }
    }
  }
});
canvas.addEventListener('pointerdown', e => {
  AudioSys.init();
  if (AudioSys.ctx && AudioSys.ctx.state === 'suspended') AudioSys.ctx.resume();
  G.mouse = toGame(e);
  for (const b of G.buttons) {
    if (G.mouse.x >= b.x && G.mouse.x <= b.x + b.w && G.mouse.y >= b.y && G.mouse.y <= b.y + b.h) {
      AudioSys.snap();
      if (b.id.startsWith('mode:')) startMode(b.id.slice(5));
      else if (b.id === 'start-duel') startDuel();
      else if (b.id === 'next' || b.id === 'again') nextDuel();
      else if (b.id === 'rematch') startDuel();
      else if (b.id === 'menu') G.screen = 'title';
      return;
    }
  }
  if (G.screen === 'duel' && G.phase === 'await') {
    const n = G.playerHand.length;
    for (let i = n - 1; i >= 0; i--) {
      const p = handPos(i, n);
      if (Math.abs(G.mouse.x - p.x) <= CARD_W / 2 && Math.abs(G.mouse.y - p.y) <= CARD_H / 2) {
        playPlayerCard(i); return;
      }
    }
  }
});
addEventListener('keydown', e => {
  if (e.key === 'm' || e.key === 'M') { G.muted = !G.muted; AudioSys.muted = G.muted; }
  if (e.key === 'Escape' && G.screen !== 'title') G.screen = 'title';
  if (G.screen === 'duel' && G.phase === 'await' && /^[1-6]$/.test(e.key))
    playPlayerCard(+e.key - 1);
});
// ---------- staged screenshots (?shot=cover|title|power|win) ----------
function stageShot(name) {
  seed = 987654;
  if (name === 'title') { G.screen = 'title'; G.beaten = [true, true, false, false, false, false, false, false]; return; }
  G.mode = 'campaign'; G.modeName = 'CAMPAIGN'; G.rivalIdx = 3; G.duelNo = 4;
  G.beaten = [true, true, true, false, false, false, false, false];
  G.medals = MEDALS.map((_, i) => i < 7);
  startDuel();
  G.calloutQueue = [];
  if (name === 'cover') {
    G.trump = 'ember';
    G.playerHand = [
      { kind: 'suit', suit: 'ember', value: 9 }, { kind: 'suit', suit: 'tide', value: 7 },
      { kind: 'power', power: 'double', value: 5 }, { kind: 'suit', suit: 'star', value: 10 },
      { kind: 'suit', suit: 'thorn', value: 4 }, { kind: 'power', power: 'wild', value: 5 },
    ];
    G.rivalHand = G.rivalHand.slice(0, 5);
    G.playerCard = { kind: 'suit', suit: 'ember', value: 8 };
    G.rivalCard = { kind: 'suit', suit: 'tide', value: 6 };
    G.combo = 4; G.bestCombo = 4; G.tricksWon = 6; G.tricksLost = 2; G.trickNo = 9;
    G.history = ['player', 'player', 'rival', 'player', 'player', 'player', 'rival', 'player'];
    G.playerOil = 31; G.rivalOil = 14; G.score = 2840; G.best = 4120;
    G.phase = 'resolve'; G.phaseT = 999;
    G.callout = 'TRICK WON! COMBO x4'; G.calloutT = 1.35;
    G.rivalMood = 'hurt';
    burst(735, 356, '#ffb347', 34); burst(640, 300, '#ffd94d', 22);
  } else if (name === 'power') {
    G.trump = 'star';
    G.playerHand = [
      { kind: 'power', power: 'reverse', value: 5 }, { kind: 'suit', suit: 'tide', value: 2 },
      { kind: 'suit', suit: 'ember', value: 10 }, { kind: 'power', power: 'steal', value: 5 },
      { kind: 'suit', suit: 'star', value: 6 }, { kind: 'suit', suit: 'thorn', value: 8 },
    ];
    G.playerCard = { kind: 'power', power: 'reverse', value: 5 };
    G.rivalCard = { kind: 'suit', suit: 'star', value: 10 };
    G.combo = 2; G.tricksWon = 4; G.tricksLost = 3; G.trickNo = 8;
    G.history = ['rival', 'player', 'player', 'rival', 'player', 'rival', 'player'];
    G.playerOil = 24; G.rivalOil = 19; G.score = 1730; G.best = 4120;
    G.phase = 'resolve'; G.phaseT = 999;
    G.callout = 'REVERSE!'; G.calloutColor = '#e8b4ff'; G.calloutT = 1.35;
    burst(545, 356, '#c39bd3', 30);
  } else if (name === 'win') {
    G.score = 3980; G.best = 4120; G.tricksWon = 9; G.tricksLost = 3;
    G.bestCombo = 5; G.playerOil = 33; G.rivalOil = 0;
    G.hasNext = true; G.screen = 'win'; G.rivalMood = 'defeated';
    burst(640, 280, '#ffd94d', 50);
  }
}
const shotParam = new URLSearchParams(location.search).get('shot');
if (shotParam) stageShot(shotParam);
window.__emberfall = G; // playtest hook
requestAnimationFrame(frame);
