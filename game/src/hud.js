// HUD for the duel, v4 festival night: slim indigo top bar, rival mask plate
// left, intent plate right, ladder/power edge strips, combo/surge badges,
// slim bottom bar (your lantern + score). Arena + hand fully readable.
'use strict';
function panel(ctx, x, y, w, h) {
  rr(ctx, x, y, w, h, 16);
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, 'rgba(43,18,96,0.95)'); g.addColorStop(1, 'rgba(24,8,64,0.95)');
  ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#ffd94d'; ctx.stroke();
  ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(255,92,168,0.7)';
  rr(ctx, x + 5, y + 5, w - 10, h - 10, 12); ctx.stroke();
}
function drawButton(ctx, G, id, x, y, w, h, label, sub = null, accent = '#e08a00') {
  const hov = G.mouse.x >= x && G.mouse.x <= x + w && G.mouse.y >= y && G.mouse.y <= y + h;
  rr(ctx, x, y, w, h, 14);
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, hov ? '#ffc44d' : accent); g.addColorStop(1, hov ? '#e91e63' : '#2a1060');
  ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#fff3b0'; ctx.stroke();
  textShadow(ctx, label, x + w / 2, y + h / 2 - (sub ? 12 : 0), Math.min(25, w / 7.2), '#fffdf4');
  if (sub) text(ctx, sub, x + w / 2, y + h / 2 + 16, 13.5, '#fff0cc');
  G.buttons.push({ id, x, y, w, h });
}
function drawTopBar(ctx, G) {
  const g = ctx.createLinearGradient(0, 0, 0, 46);
  g.addColorStop(0, '#2a1060'); g.addColorStop(1, '#180845');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 46);
  ctx.fillStyle = '#ffd94d'; ctx.fillRect(0, 46, W, 3);
  drawSuitShape(ctx, 'flame', 34, 23, 17, '#ff8c42');
  textShadow(ctx, 'EMBERFALL DUEL', 58, 23, 24, '#ffd94d', 'left');
  // mode + duel/trick pill, centre-left
  rr(ctx, 330, 7, 330, 32, 16);
  ctx.fillStyle = 'rgba(255,217,77,0.16)'; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,217,77,0.75)'; ctx.stroke();
  text(ctx, `${G.modeName} · DUEL ${G.duelNo} · TRICK ${G.trickNo}`, 495, 23, 16, '#ffe3b3');
  text(ctx, `tricks ${G.tricksWon}–${G.tricksLost}`, 740, 23, 16, '#e8d5ae');
  // TRUMP banner pill — big, suit-coloured, unmissable
  const tr = SUIT_BY_ID[G.trump];
  rr(ctx, 884, 3, 292, 40, 20);
  const tg = ctx.createLinearGradient(884, 0, 1176, 0);
  tg.addColorStop(0, tr.dark); tg.addColorStop(0.5, tr.color); tg.addColorStop(1, tr.dark);
  ctx.fillStyle = tg; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#fff3b0'; ctx.stroke();
  textShadow(ctx, 'TRUMP', 956, 23, 18, '#ffffff');
  drawSuitShape(ctx, tr.shape, 1028, 23, 15, '#ffffff');
  textShadow(ctx, tr.name.toUpperCase(), 1054, 23, 22, '#ffffff', 'left');
  text(ctx, G.muted ? 'M: unmute' : 'M: mute', 1258, 23, 13, '#d8c39a', 'right');
}
// LEFT plate under the rival mask: nameplate + HUGE rival lantern bar.
function drawRivalPlate(ctx, G, t) {
  const r = G.rival;
  const fav = SUIT_BY_ID[r.suit];
  panel(ctx, 86, 286, 292, 112);
  ctx.save();
  rr(ctx, 86, 286, 292, 112, 16); ctx.clip();
  ctx.fillStyle = fav.color; ctx.fillRect(86, 286, 292, 28);
  ctx.restore();
  textShadow(ctx, `★ RIVAL KEEPER ${G.rivalIdx + 1} OF 8 ★`, 232, 300, 15, '#ffffff');
  ctx.font = `bold 32px ${FONT}`;
  const nameSize = Math.min(32, 32 * 262 / Math.max(1, ctx.measureText(r.name).width));
  textShadow(ctx, r.name, 232, 336, nameSize, '#ffd94d');
  text(ctx, 'RIVAL LANTERN', 106, 362, 12.5, '#ffe3b3', 'left');
  drawLanternBar(ctx, 106, 370, 196, 24, G.rivalOil / G.rivalOilMax, G.rivalOil, '#ff4d00', t, false);
  textShadow(ctx, String(Math.max(0, Math.ceil(G.rivalOil))), 340, 380, 44, '#ffffff');
}
// RIGHT plate of the rival band: speech bubble quote, intent tell, favours chip.
function drawIntentPlate(ctx, G, t) {
  const r = G.rival;
  const fav = SUIT_BY_ID[r.suit];
  panel(ctx, 792, 58, 404, 122);
  rr(ctx, 812, 72, 364, 46, 14);
  ctx.fillStyle = '#fff8ea'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(958, 118); ctx.lineTo(980, 134); ctx.lineTo(1002, 118); ctx.closePath();
  ctx.fillStyle = '#fff8ea'; ctx.fill();
  ctx.font = `bold 19px ${FONT}`;
  const q = `“${r.quote}”`;
  const qSize = Math.min(19, 19 * 340 / Math.max(1, ctx.measureText(q).width));
  text(ctx, q, 994, 95, qSize, '#5a3410');
  textShadow(ctx, `${G.intent.icon} ${G.intent.label}`, 824, 148, 19, '#ffd94d', 'left');
  // favours chip, right-aligned in the plate
  rr(ctx, 1042, 132, 134, 32, 16);
  ctx.fillStyle = fav.dark; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = fav.light; ctx.stroke();
  drawSuitShape(ctx, fav.shape, 1062, 148, 11, '#ffffff');
  text(ctx, `favours ${fav.name}`, 1078, 148, 13.5, '#ffffff', 'left');
}
// LEFT edge strip: the 8-keeper ladder as mini portraits.
function drawLadderStrip(ctx, G, t) {
  text(ctx, 'LADDER', 38, 68, 11.5, '#ffe3b3');
  RIVALS.forEach((rv, i) => {
    const cy = 104 + i * 58;
    drawPortrait(ctx, rv, 38, cy, 22, G.beaten[i] ? 'defeated' : 'idle', t + i);
    if (i === G.rivalIdx) {
      ctx.beginPath(); ctx.arc(38, cy, 27, 0, Math.PI * 2);
      ctx.lineWidth = 3.5; ctx.strokeStyle = '#ffd94d'; ctx.stroke();
    }
    if (G.beaten[i]) {
      ctx.beginPath(); ctx.arc(56, cy - 18, 10, 0, Math.PI * 2);
      ctx.fillStyle = '#22b84f'; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = '#fff3b0'; ctx.stroke();
      text(ctx, '✓', 56, cy - 17.5, 12, '#ffffff');
    }
  });
}
// RIGHT edge strip: the 6 power-card types as icon tiles.
function drawPowerStrip(ctx, G, t) {
  text(ctx, 'POWER ×12', 1238, 68, 11, '#ffe3b3');
  POWERS.forEach((p, i) => {
    const x = 1216, y = 80 + i * 64;
    rr(ctx, x, y, 52, 56, 10);
    const pg = ctx.createLinearGradient(0, y, 0, y + 56);
    pg.addColorStop(0, p.color); pg.addColorStop(1, '#33104a');
    ctx.fillStyle = pg; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#ffd94d'; ctx.stroke();
    text(ctx, p.icon, x + 26, y + 20, 21, '#ffffff');
    ctx.font = `bold 9.5px ${FONT}`;
    const ns = Math.min(9.5, 9.5 * 48 / Math.max(1, ctx.measureText(p.name).width));
    text(ctx, p.name, x + 26, y + 43, ns, '#ffd94d');
  });
}
// Corner badge shell: dark disc, gold ring, label under.
function badgeDisc(ctx, x, y, r, hot) {
  const glow = ctx.createRadialGradient(x, y, 4, x, y, r * 1.7);
  glow.addColorStop(0, hot ? 'rgba(255,92,168,0.5)' : 'rgba(255,196,92,0.32)');
  glow.addColorStop(1, 'rgba(255,196,92,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, r * 1.7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, 6, x, y, r);
  g.addColorStop(0, '#4527a0'); g.addColorStop(1, '#180845');
  ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = hot ? '#fff3b0' : '#ffd94d'; ctx.stroke();
}
// LEFT badge: combo streak fire, huge. Trick-history pips beneath.
function drawComboBadge(ctx, G, t) {
  const x = 168, y = 472, r = 56;
  badgeDisc(ctx, x, y, r, G.combo > 1);
  for (let i = 0; i < 5; i++) {
    const cx = x - 36 + i * 18;
    const lit = i < Math.min(G.combo, 5);
    drawSuitShape(ctx, 'flame', cx, y - 26, lit ? 13 : 10,
      lit ? '#ff7a1f' : 'rgba(255,255,255,0.22)');
  }
  textShadow(ctx, G.combo > 0 ? `x${G.combo}` : 'x0', x, y + 12, 44,
    G.combo > 1 ? '#ffd94d' : '#e8d5ae');
  text(ctx, 'COMBO', x, y + 40, 14, '#ffe3b3');
  if (!G.history.length) text(ctx, 'win tricks to build fire', x, y + 82, 13.5, '#fff3d6');
}
// RIGHT badge: Lantern Surge meter as a charging ring, huge percent.
function drawSurgeBadge(ctx, G, t) {
  const x = 1128, y = 272, r = 58;
  badgeDisc(ctx, x, y, r, G.surgeReady);
  if (G.surgeReady) { // keep READY readable: dark core inside the bright ring
    ctx.beginPath(); ctx.arc(x, y, r - 15, 0, Math.PI * 2);
    ctx.fillStyle = '#180845'; ctx.fill();
  }
  // charge ring
  ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath(); ctx.arc(x, y, r - 9, 0, Math.PI * 2); ctx.stroke();
  const frac = clamp(G.surge / 100, 0, 1);
  if (frac > 0.01) {
    ctx.strokeStyle = G.surgeReady ? '#ffd94d' : '#ffb400';
    ctx.beginPath();
    ctx.arc(x, y, r - 9, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2);
    ctx.stroke();
  }
  drawSuitShape(ctx, 'flame', x, y - 24, 15, '#ff8c42');
  textShadow(ctx, G.surgeReady ? 'READY!' : `${Math.floor(G.surge)}%`, x, y + 12,
    G.surgeReady ? 25 : 38, '#ffd94d');
  text(ctx, '🏮 SURGE', x, y + 40, 14, '#ffe3b3');
  text(ctx, G.surgeReady ? '⚡ +8 dmg · +400' : 'win tricks to charge',
    x, y + 84, 13.5, G.surgeReady ? '#fff3b0' : '#fff3d6');
}
// Slim bottom bar: your lantern (left), trick-history pips (centre), score
// (right) — hand cards stay fully readable above it.
function drawBottomPlates(ctx, G, t) {
  const g = ctx.createLinearGradient(0, 668, 0, H);
  g.addColorStop(0, 'rgba(43,18,96,0.96)'); g.addColorStop(1, 'rgba(18,6,52,0.98)');
  ctx.fillStyle = g; ctx.fillRect(0, 668, W, H - 668);
  ctx.fillStyle = '#ffd94d'; ctx.fillRect(0, 668, W, 3);
  text(ctx, 'YOUR LANTERN', 26, 694, 15, '#ffe3b3', 'left');
  drawLanternBar(ctx, 168, 682, 252, 24, G.playerOil / G.playerOilMax, G.playerOil,
    '#00c853', t, G.surgeReady);
  textShadow(ctx, String(Math.max(0, Math.ceil(G.playerOil))), 462, 694, 42, '#ffffff');
  // trick history pips, centre of the bar
  const hist = G.history.slice(-9);
  text(ctx, 'TRICKS', 640, 680, 11, '#ffe3b3');
  hist.forEach((hst, i) => {
    const cx = 640 + (i - (hist.length - 1) / 2) * 27;
    ctx.beginPath(); ctx.arc(cx, 702, 11, 0, Math.PI * 2);
    ctx.fillStyle = hst === 'player' ? '#00c853' : hst === 'rival' ? '#e03a2f' : '#a98f66';
    ctx.fill();
    ctx.lineWidth = 1.6; ctx.strokeStyle = '#fff3b0'; ctx.stroke();
    text(ctx, hst === 'player' ? 'W' : hst === 'rival' ? 'L' : '–', cx, 702.5, 11, '#fff');
  });
  if (!hist.length) text(ctx, 'win tricks to drain the rival lantern', 640, 702, 14, '#fff3d6');
  text(ctx, 'SCORE', 884, 680, 12, '#ffe3b3', 'left');
  textShadow(ctx, String(G.score), 884, 703, 32, '#ffffff', 'left');
  text(ctx, `best ${G.best} · medals ${G.medals.filter(Boolean).length}/12`, 1254, 694, 15,
    '#e8d5ff', 'right');
}
function drawCallout(ctx, G, t) {
  if (!G.callout || G.calloutT <= 0) return;
  const a = clamp(G.calloutT / 0.35, 0, 1) * clamp((1.6 - G.calloutT) / 0.18, 0, 1);
  const pop = 1 + 0.28 * Math.max(0, G.calloutT - 1.35) / 0.25;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.translate(640, 512); ctx.scale(pop, pop);
  ctx.font = `bold 44px ${FONT}`;
  const w = ctx.measureText(G.callout).width + 76;
  // ribbon banner across the arena/hand seam, clear of every numeral
  ctx.fillStyle = '#7b1042';
  for (const sx of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(sx * (w / 2 - 6), -27); ctx.lineTo(sx * (w / 2 + 36), -35);
    ctx.lineTo(sx * (w / 2 + 23), 0); ctx.lineTo(sx * (w / 2 + 36), 35);
    ctx.lineTo(sx * (w / 2 - 6), 27); ctx.closePath(); ctx.fill();
  }
  rr(ctx, -w / 2, -30, w, 60, 18);
  const g = ctx.createLinearGradient(0, -30, 0, 30);
  g.addColorStop(0, '#ff5ca8'); g.addColorStop(0.55, '#e91e63'); g.addColorStop(1, '#ad1457');
  ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#ffd94d'; ctx.stroke();
  textShadow(ctx, G.callout, 0, 2, 44, G.calloutColor || '#ffffff');
  ctx.restore();
}
function drawParticles(ctx, G) {
  for (const p of G.particles) {
    ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
