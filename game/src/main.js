// EMBERFALL DUEL — game state, duel flow, input, animation loop, staged shots.
// v3 overhaul: full-bleed table, rival centre-top, giant arena + hand cards.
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
  surge: 0, surgeReady: false,
  intent: { icon: '?', label: 'watching you' }, rivalMood: 'idle', moodT: 0,
  callout: '', calloutT: 0, calloutColor: '#ffffff', calloutQueue: [],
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
function callout(str, color = '#ffffff') { G.calloutQueue.push({ str, color }); }
function burst(x, y, color, n = 26) {
  for (let i = 0; i < n; i++) {
    const a = rng() * Math.PI * 2, sp = 60 + rng() * 280;
    G.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 90,
      r: 2.5 + rng() * 4.5, life: 0.95, maxLife: 0.95, color });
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
  G.surge = 0; G.surgeReady = false;
  G.phase = 'await'; G.playerCard = null; G.rivalCard = null;
  G.rivalMood = 'idle'; G.peekT = 0; G.screen = 'duel';
  G.intent = rivalIntent(G.rivalHand, G.trump, G.rival, rng);
  callout(`DUEL ${G.duelNo}: ${G.rival.name.split(' ').slice(-1)[0].toUpperCase()}!`);
  AudioSys.deal();
}
function handPos(i, n) {
  const spacing = 178;
  const x = 640 + (i - (n - 1) / 2) * spacing;
  const lift = G.hoverCard === i && G.phase === 'await' ? 36 : 0;
  const arc = Math.abs(i - (n - 1) / 2) * 7;
  return { x, y: 606 + arc - lift, rot: (i - (n - 1) / 2) * 0.045 };
}
// Rival hand backs fanned behind/above the centre-top portrait.
function backPos(i, n) {
  return {
    x: 640 + (i - (n - 1) / 2) * 138,
    y: 100 + Math.abs(i - (n - 1) / 2) * 13,
    rot: (i - (n - 1) / 2) * 0.10,
  };
}
function playPlayerCard(i) {
  if (G.phase !== 'await' || i < 0 || i >= G.playerHand.length) return;
  const card = G.playerHand.splice(i, 1)[0];
  G.playerCard = card;
  G.playedHistory.push(card);
  const p = handPos(i, G.playerHand.length + 1);
  G.flyers.push({ card, x: p.x, y: p.y, tx: ARENA_PX, ty: ARENA_Y, t: 0, faceUp: true, w: CARD_W, h: CARD_H, tw: ARENA_W, th: ARENA_H });
  G.phase = 'rivalThink'; G.phaseT = 0.85;
  AudioSys.snap();
  if (card.kind === 'power') { AudioSys.power(); callout(POWER_BY_ID[card.power].name + '!', '#ffe3ff'); unlockMedal(4); }
  if (card.kind === 'power' && card.power === 'peek') G.peekT = 4;
}
function rivalPlay() {
  const i = rivalChoose(G.rivalHand, G.playerCard, G.trump, G.rival, rng);
  const card = G.rivalHand.splice(i, 1)[0];
  G.rivalCard = card;
  const bp = backPos(i, G.rivalHand.length + 1);
  G.flyers.push({ card, x: bp.x, y: bp.y, tx: ARENA_RX, ty: ARENA_Y, t: 0, faceUp: false, flipAt: 0.45, w: BACK_W, h: BACK_H, tw: ARENA_W, th: ARENA_H });
  G.phase = 'resolve'; G.phaseT = 1.55;
  AudioSys.flip();
  if (card.kind === 'power' && card.power === 'peek') callout('RIVAL PEEKS!', '#d6f0ff');
}
function resolveCurrentTrick() {
  const res = resolveTrick(G.playerCard, G.rivalCard, G.trump);
  G.history.push(res.winner);
  for (const note of res.notes) if (!['PEEK!', 'RIVAL PEEKS!'].includes(note)) callout(note, '#ffe3ff');
  if (res.winner === 'player') {
    G.combo++; G.bestCombo = Math.max(G.bestCombo, G.combo);
    G.tricksWon++;
    let dmg = res.damage + Math.max(0, G.combo - 1) * 2;
    const comboHit = detectCombo(G.playedHistory);
    if (comboHit) { dmg += comboHit.bonus; callout(comboHit.name, '#d2ffd9'); }
    // LANTERN SURGE: armed meter discharges on a trick win
    if (G.surgeReady) {
      dmg += 8; G.score += 400; G.surge = 0; G.surgeReady = false;
      callout('⚡ SURGE! +400', '#fff3b0');
      burst(1128, 272, '#ffd94d', 44);
      AudioSys.power();
    } else {
      G.surge = Math.min(100, G.surge + 16 + G.combo * 4);
      if (G.surge >= 100) { G.surgeReady = true; callout('🏮 SURGE READY!', '#fff3b0'); }
    }
    G.rivalOil -= dmg;
    G.score += dmg * 10 * Math.max(1, G.combo);
    callout(G.combo > 1 ? `TRICK WON! COMBO x${G.combo}` : 'TRICK WON!', '#ffffff');
    G.rivalMood = 'hurt'; G.moodT = 1.4;
    burst(ARENA_RX, ARENA_Y, '#ffb347', 34);
    burst(640, ARENA_Y - 60, '#ffd94d', 20);
    AudioSys.win(G.combo);
    if (G.combo >= 4) unlockMedal(2);
    if (G.playerCard.kind === 'suit' && G.playerCard.suit === G.trump) unlockMedal(3);
    unlockMedal(0);
  } else if (res.winner === 'rival') {
    G.combo = 0; G.tricksLost++;
    G.surge = Math.max(0, G.surge - 12);
    if (G.surge < 100) G.surgeReady = false;
    G.playerOil -= res.damage;
    callout('TRICK LOST!', '#ffe0d6');
    G.rivalMood = 'happy'; G.moodT = 1.4;
    G.shake = 0.35;
    burst(ARENA_PX, ARENA_Y, '#a5e0ff', 22);
    AudioSys.lose();
  } else {
    callout('TIED TRICK!', '#fff3d6');
    AudioSys.flip();
  }
  G.best = Math.max(G.best, G.score); save();
  G.phase = 'collect'; G.phaseT = 0.75;
}
function afterTrick() {
  G.playerCard = null; G.rivalCard = null;
  if (G.rivalOil <= 0) return endDuel(true);
  if (G.playerOil <= 0) return endDuel(false);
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
    burst(640, 300, '#ffd94d', 80);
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
// ---------- drawing the duel: full-bleed table, no side panels ----------
function drawDuel(t) {
  drawTavern(ctx, t);
  // rival hand backs fanned behind/above the portrait (faces while peeked)
  const rn = G.rivalHand.length;
  for (let i = 0; i < rn; i++) {
    const bp = backPos(i, rn);
    if (G.peekT > 0) drawCardFace(ctx, G.rivalHand[i], bp.x, bp.y, BACK_W, BACK_H,
      { rot: bp.rot, trump: G.rivalHand[i].kind === 'suit' && G.rivalHand[i].suit === G.trump });
    else drawCardBack(ctx, bp.x, bp.y, BACK_W, BACK_H, bp.rot);
  }
  // rival LARGE centre-top, facing the player across the table
  drawPortrait(ctx, G.rival, 640, 142, 88, G.rivalMood, t);
  if (G.peekT > 0) textShadow(ctx, '👁 PEEKED!', 640, 244, 19, '#d6f0ff');
  // glowing trick arena on the felt
  const ag = ctx.createRadialGradient(640, ARENA_Y, 30, 640, ARENA_Y, 330);
  ag.addColorStop(0, 'rgba(255,232,165,0.55)');
  ag.addColorStop(0.7, 'rgba(255,190,90,0.22)');
  ag.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = ag;
  ctx.beginPath(); ctx.ellipse(640, ARENA_Y, 330, 205, 0, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 4; ctx.setLineDash([14, 10]);
  ctx.strokeStyle = 'rgba(255,217,77,0.9)';
  ctx.beginPath(); ctx.ellipse(640, ARENA_Y, 292, 176, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath(); ctx.ellipse(640, ARENA_Y, 274, 162, 0, 0, Math.PI * 2); ctx.stroke();
  // suit watermarks riding the arena rim
  SUITS.forEach((s, i) => {
    const a = i * Math.PI / 2 + Math.PI / 4 + t * 0.04;
    ctx.globalAlpha = 0.55;
    drawSuitShape(ctx, s.shape, 640 + Math.cos(a) * 292, ARENA_Y + Math.sin(a) * 176, 18, s.light);
    ctx.globalAlpha = 1;
  });
  // arena slots for the two GIANT played cards
  for (const x of [ARENA_PX, ARENA_RX]) {
    rr(ctx, x - ARENA_W / 2, ARENA_Y - ARENA_H / 2, ARENA_W, ARENA_H, 16);
    ctx.fillStyle = 'rgba(0,60,45,0.35)'; ctx.fill();
    ctx.lineWidth = 3; ctx.setLineDash([9, 8]); ctx.strokeStyle = 'rgba(255,243,176,0.85)'; ctx.stroke();
    ctx.setLineDash([]);
  }
  const flying = new Set(G.flyers.map(f => f.card));
  if (G.playerCard && !flying.has(G.playerCard))
    drawCardFace(ctx, G.playerCard, ARENA_PX, ARENA_Y, ARENA_W, ARENA_H,
      { trump: G.playerCard.kind === 'suit' && G.playerCard.suit === G.trump, glow: G.phase === 'resolve' });
  if (G.rivalCard && !flying.has(G.rivalCard))
    drawCardFace(ctx, G.rivalCard, ARENA_RX, ARENA_Y, ARENA_W, ARENA_H,
      { trump: G.rivalCard.kind === 'suit' && G.rivalCard.suit === G.trump });
  // VS badge over the clash
  const vsPulse = 1 + Math.sin(t * 4) * 0.05;
  ctx.save(); ctx.translate(640, ARENA_Y); ctx.scale(vsPulse, vsPulse);
  ctx.beginPath(); ctx.arc(0, 0, 40, 0, Math.PI * 2);
  const vg = ctx.createRadialGradient(-11, -13, 4, 0, 0, 42);
  vg.addColorStop(0, '#ff7a1f'); vg.addColorStop(1, '#a82e04');
  ctx.fillStyle = vg; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#ffd94d'; ctx.stroke();
  textShadow(ctx, 'VS', 0, 1, 33, '#ffffff');
  ctx.restore();
  // player hand: GIANT cards fanned across the full width
  const n = G.playerHand.length;
  G.playerHand.forEach((card, i) => {
    const p = handPos(i, n);
    drawCardFace(ctx, card, p.x, p.y, CARD_W, CARD_H, {
      rot: p.rot, glow: G.hoverCard === i && G.phase === 'await',
      trump: card.kind === 'suit' && card.suit === G.trump,
      dim: G.phase !== 'await',
    });
    // keyboard slot number, clear of the bottom plates
    ctx.beginPath(); ctx.arc(p.x - CARD_W / 2 + 17, p.y - CARD_H / 2 + 42, 13, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(64,32,8,0.92)'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#ffd94d'; ctx.stroke();
    text(ctx, String(i + 1), p.x - CARD_W / 2 + 17, p.y - CARD_H / 2 + 42.5, 14, '#ffd94d');
  });
  // flyers (sliding / flipping cards)
  for (const f of G.flyers) {
    const e = 1 - Math.pow(1 - f.t, 3);
    const x = lerp(f.x, f.tx, e), y = lerp(f.y, f.ty, e) - Math.sin(e * Math.PI) * 52;
    const w = lerp(f.w, f.tw, e), h = lerp(f.h, f.th, e);
    const faceUp = f.faceUp || f.t >= (f.flipAt || 2);
    const flipSquash = f.flipAt && Math.abs(f.t - f.flipAt) < 0.16
      ? Math.abs(f.t - f.flipAt) / 0.16 : 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(Math.max(0.08, flipSquash), 1); ctx.translate(-x, -y);
    if (faceUp) drawCardFace(ctx, f.card, x, y, w, h, { trump: f.card.kind === 'suit' && f.card.suit === G.trump });
    else drawCardBack(ctx, x, y, w, h);
    ctx.restore();
  }
  // band plates, edge strips, corner badges, bottom plates, top bar
  drawRivalPlate(ctx, G, t);
  drawIntentPlate(ctx, G, t);
  drawLadderStrip(ctx, G, t);
  drawPowerStrip(ctx, G, t);
  drawComboBadge(ctx, G, t);
  drawSurgeBadge(ctx, G, t);
  drawBottomPlates(ctx, G, t);
  drawTopBar(ctx, G);
  // prompt chip on the arena/hand seam while awaiting a play
  if (G.phase === 'await') {
    rr(ctx, 505, 484, 270, 36, 18);
    ctx.fillStyle = 'rgba(64,32,8,0.92)'; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffd94d'; ctx.stroke();
    text(ctx, `▼ TRICK ${G.trickNo} — pick a card ▼`, 640, 502, 17, '#ffd94d');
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
  if (name === 'title') {
    G.screen = 'title';
    G.beaten = [true, true, true, false, false, false, false, false];
    G.best = 4120; G.medals = MEDALS.map((_, i) => i < 7);
    return;
  }
  G.mode = 'campaign'; G.modeName = 'CAMPAIGN';
  G.medals = MEDALS.map((_, i) => i < 9);
  if (name === 'cover') {
    // peak clash vs the biggest rival: Lord Emberfall, final duel
    G.rivalIdx = 7; G.duelNo = 8;
    G.beaten = [true, true, true, true, true, true, true, false];
    startDuel();
    G.calloutQueue = [];
    G.trump = 'ember';
    G.playerHand = [
      { kind: 'suit', suit: 'ember', value: 9 }, { kind: 'suit', suit: 'tide', value: 7 },
      { kind: 'power', power: 'double', value: 5 }, { kind: 'suit', suit: 'star', value: 10 },
      { kind: 'suit', suit: 'thorn', value: 4 }, { kind: 'power', power: 'wild', value: 5 },
    ];
    G.rivalHand = G.rivalHand.slice(0, 5);
    G.playerCard = { kind: 'suit', suit: 'ember', value: 10 };
    G.rivalCard = { kind: 'suit', suit: 'star', value: 9 };
    G.combo = 4; G.bestCombo = 4; G.tricksWon = 7; G.tricksLost = 2; G.trickNo = 10;
    G.history = ['player', 'player', 'rival', 'player', 'player', 'player', 'rival', 'player', 'player'];
    G.surge = 86; G.surgeReady = false;
    G.playerOil = 31; G.rivalOil = 12; G.score = 4860; G.best = 6120;
    G.phase = 'resolve'; G.phaseT = 999;
    G.callout = 'TRICK WON! COMBO x4'; G.calloutColor = '#ffffff'; G.calloutT = 1.35;
    G.rivalMood = 'hurt';
    burst(ARENA_RX, ARENA_Y, '#ffb347', 38); burst(640, ARENA_Y - 70, '#ffd94d', 26);
  } else if (name === 'power') {
    G.rivalIdx = 6; G.duelNo = 7;
    G.beaten = [true, true, true, true, true, true, false, false];
    startDuel();
    G.calloutQueue = [];
    G.trump = 'tide';
    G.playerHand = [
      { kind: 'power', power: 'reverse', value: 5 }, { kind: 'suit', suit: 'tide', value: 2 },
      { kind: 'suit', suit: 'ember', value: 10 }, { kind: 'power', power: 'steal', value: 5 },
      { kind: 'suit', suit: 'star', value: 6 }, { kind: 'suit', suit: 'thorn', value: 8 },
    ];
    G.playerCard = { kind: 'power', power: 'reverse', value: 5 };
    G.rivalCard = { kind: 'suit', suit: 'tide', value: 10 };
    G.combo = 2; G.tricksWon = 5; G.tricksLost = 3; G.trickNo = 9;
    G.history = ['rival', 'player', 'player', 'rival', 'player', 'rival', 'player', 'player'];
    G.surge = 100; G.surgeReady = true;
    G.playerOil = 26; G.rivalOil = 18; G.score = 3240; G.best = 6120;
    G.phase = 'resolve'; G.phaseT = 999;
    G.callout = 'REVERSE!'; G.calloutColor = '#ffe3ff'; G.calloutT = 1.35;
    burst(ARENA_PX, ARENA_Y, '#e8b4ff', 34);
  } else if (name === 'win') {
    G.rivalIdx = 7; G.duelNo = 8;
    G.beaten = [true, true, true, true, true, true, true, true];
    startDuel();
    G.calloutQueue = [];
    G.score = 6980; G.best = 6980; G.tricksWon = 10; G.tricksLost = 3;
    G.bestCombo = 6; G.playerOil = 34; G.rivalOil = 0;
    G.hasNext = false; G.screen = 'win'; G.rivalMood = 'defeated';
    burst(640, 280, '#ffd94d', 60);
  }
}
const shotParam = new URLSearchParams(location.search).get('shot');
if (shotParam) stageShot(shotParam);
window.__emberfall = G; // playtest hook
requestAnimationFrame(frame);
