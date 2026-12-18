// HUD for the duel: top bar + trump banner, huge rival panel, combo/surge panel.
// v2: rival portrait dominates the left, Lantern Surge meter on the right.
'use strict';
function panel(ctx, x, y, w, h) {
  rr(ctx, x, y, w, h, 16);
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, 'rgba(96,52,16,0.94)'); g.addColorStop(1, 'rgba(64,32,8,0.94)');
  ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#ffd94d'; ctx.stroke();
}
function drawButton(ctx, G, id, x, y, w, h, label, sub = null, accent = '#e08a00') {
  const hov = G.mouse.x >= x && G.mouse.x <= x + w && G.mouse.y >= y && G.mouse.y <= y + h;
  rr(ctx, x, y, w, h, 14);
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, hov ? '#ffc44d' : accent); g.addColorStop(1, hov ? '#e08a00' : '#a85f00');
  ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#fff3b0'; ctx.stroke();
  textShadow(ctx, label, x + w / 2, y + h / 2 - (sub ? 12 : 0), Math.min(25, w / 7.2), '#fffdf4');
  if (sub) text(ctx, sub, x + w / 2, y + h / 2 + 16, 13.5, '#fff0cc');
  G.buttons.push({ id, x, y, w, h });
}
function drawTopBar(ctx, G) {
  const g = ctx.createLinearGradient(0, 0, 0, 56);
  g.addColorStop(0, '#6b3a10'); g.addColorStop(1, '#4a2608');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 56);
  ctx.fillStyle = '#ffd94d'; ctx.fillRect(0, 56, W, 3);
  drawSuitShape(ctx, 'flame', 36, 28, 19, '#ff8c42');
  textShadow(ctx, 'EMBERFALL DUEL', 62, 28, 25, '#ffd94d', 'left');
  // mode pill
  rr(ctx, 332, 12, 176, 32, 16);
  ctx.fillStyle = 'rgba(255,217,77,0.18)'; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,217,77,0.75)'; ctx.stroke();
  text(ctx, G.modeName, 420, 28, 16, '#ffe3b3');
  textShadow(ctx, `SCORE ${G.score}`, 640, 28, 26, '#ffffff');
  text(ctx, `BEST ${G.best}`, 798, 28, 15, '#e8d5ae');
  // TRUMP banner pill — big, suit-coloured, unmissable
  const tr = SUIT_BY_ID[G.trump];
  rr(ctx, 884, 6, 292, 44, 22);
  const tg = ctx.createLinearGradient(884, 0, 1176, 0);
  tg.addColorStop(0, tr.dark); tg.addColorStop(0.5, tr.color); tg.addColorStop(1, tr.dark);
  ctx.fillStyle = tg; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#fff3b0'; ctx.stroke();
  textShadow(ctx, 'TRUMP', 958, 28, 19, '#ffffff');
  drawSuitShape(ctx, tr.shape, 1032, 28, 17, '#ffffff');
  textShadow(ctx, tr.name.toUpperCase(), 1058, 28, 23, '#ffffff', 'left');
  text(ctx, G.muted ? 'M: unmute' : 'M: mute', 1258, 28, 13, '#d8c39a', 'right');
}
// LEFT: the rival, HUGE — portrait, nameplate, speech bubble, ladder strip.
function drawRivalPanel(ctx, G, t) {
  const r = G.rival;
  panel(ctx, 10, 68, 292, 466);
  const fav = SUIT_BY_ID[r.suit];
  // favoured-suit ribbon across the panel top
  ctx.save();
  rr(ctx, 10, 68, 292, 466, 16); ctx.clip();
  ctx.fillStyle = fav.color; ctx.fillRect(10, 68, 292, 34);
  ctx.restore();
  textShadow(ctx, `★ RIVAL KEEPER ${G.rivalIdx + 1} OF 8 ★`, 156, 85, 16, '#ffffff');
  drawPortrait(ctx, r, 156, 222, 108, G.rivalMood, t);
  textShadow(ctx, r.name, 156, 354, 27, '#ffd94d');
  text(ctx, r.title, 156, 380, 16, '#ffe3b3');
  // favours chip
  rr(ctx, 76, 394, 160, 30, 15);
  ctx.fillStyle = fav.dark; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = fav.light; ctx.stroke();
  drawSuitShape(ctx, fav.shape, 98, 409, 12, '#ffffff');
  text(ctx, `favours ${fav.name}`, 116, 409, 15, '#ffffff', 'left');
  // speech bubble: quote + readable intent tell
  rr(ctx, 28, 434, 256, 52, 14);
  ctx.fillStyle = '#fff8ea'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(140, 434); ctx.lineTo(156, 418); ctx.lineTo(172, 434); ctx.closePath();
  ctx.fillStyle = '#fff8ea'; ctx.fill();
  text(ctx, `“${r.quote}”`, 156, 450, 14.5, '#5a3410');
  text(ctx, `${G.intent.icon} ${G.intent.label}`, 156, 471, 15, fav.dark);
  // keeper ladder: 8 mini portraits
  text(ctx, 'KEEPER LADDER', 156, 496, 12.5, '#ffd94d');
  RIVALS.forEach((rv, i) => {
    const cx = 42 + i * 32.5;
    drawPortrait(ctx, rv, cx, 518, 13.5, G.beaten[i] ? 'defeated' : 'idle', t + i);
    if (i === G.rivalIdx) {
      ctx.beginPath(); ctx.arc(cx, 518, 18, 0, Math.PI * 2);
      ctx.lineWidth = 3; ctx.strokeStyle = '#ffd94d'; ctx.stroke();
    }
    if (G.beaten[i]) text(ctx, '✓', cx + 11, 506, 13, '#7be495');
  });
}
// RIGHT: you — combo fire, Lantern Surge meter, power icons, history, medals.
function drawRightPanel(ctx, G, t) {
  panel(ctx, 978, 68, 292, 466);
  ctx.save();
  rr(ctx, 978, 68, 292, 466, 16); ctx.clip();
  ctx.fillStyle = '#0e7d63'; ctx.fillRect(978, 68, 292, 34);
  ctx.restore();
  textShadow(ctx, '★ YOUR TABLE ★', 1124, 85, 16, '#ffffff');
  // combo streak, big
  text(ctx, 'COMBO STREAK', 1124, 122, 14, '#ffd94d');
  for (let i = 0; i < 5; i++) {
    const cx = 1036 + i * 44;
    const lit = i < Math.min(G.combo, 5);
    if (lit) {
      const glow = ctx.createRadialGradient(cx, 156, 2, cx, 156, 30);
      glow.addColorStop(0, 'rgba(255,160,60,0.8)'); glow.addColorStop(1, 'rgba(255,160,60,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, 156, 30, 0, Math.PI * 2); ctx.fill();
    }
    drawSuitShape(ctx, 'flame', cx, 156, lit ? 19 : 15, lit ? '#ff7a1f' : 'rgba(255,255,255,0.20)');
  }
  textShadow(ctx, G.combo > 1 ? `COMBO x${G.combo}` : 'win tricks to build fire', 1124, 192,
    G.combo > 1 ? 27 : 15, G.combo > 1 ? '#ffd94d' : '#e8d5ae');
  // LANTERN SURGE meter (new system): fills on trick wins, arms a bonus strike
  text(ctx, '🏮 LANTERN SURGE', 1124, 226, 15, '#ffd94d');
  rr(ctx, 1000, 240, 248, 30, 15);
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = G.surgeReady ? '#fff3b0' : '#d9a441'; ctx.stroke();
  const sw = 242 * clamp(G.surge / 100, 0, 1);
  if (sw > 4) {
    const sg = ctx.createLinearGradient(1000, 0, 1248, 0);
    sg.addColorStop(0, '#ff7a1f'); sg.addColorStop(0.6, '#ffb400'); sg.addColorStop(1, '#fff3b0');
    rr(ctx, 1003, 243, sw, 24, 12); ctx.fillStyle = sg; ctx.fill();
  }
  // surge pips
  for (let i = 1; i < 5; i++) {
    ctx.fillStyle = 'rgba(90,52,16,0.65)';
    ctx.fillRect(1000 + i * 49.6 - 1.5, 242, 3, 26);
  }
  text(ctx, G.surgeReady ? '⚡ SURGE READY! +8 dmg · +400' : `surge ${Math.floor(G.surge)}% — win tricks to charge`,
    1124, 288, G.surgeReady ? 14.5 : 13.5, G.surgeReady ? '#fff3b0' : '#e8d5ae');
  // power-card icon grid 3x2
  text(ctx, 'POWER CARDS ×12', 1124, 318, 14, '#ffd94d');
  POWERS.forEach((p, i) => {
    const x = 998 + (i % 3) * 86, y = 332 + Math.floor(i / 3) * 62;
    rr(ctx, x, y, 78, 54, 10);
    const pg = ctx.createLinearGradient(0, y, 0, y + 54);
    pg.addColorStop(0, p.color); pg.addColorStop(1, '#33104a');
    ctx.fillStyle = pg; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#ffd94d'; ctx.stroke();
    text(ctx, p.icon, x + 39, y + 19, 21, '#ffffff');
    ctx.font = `bold 11px ${FONT}`;
    const ns = Math.min(11, 11 * 72 / Math.max(1, ctx.measureText(p.name).width));
    text(ctx, p.name, x + 39, y + 42, ns, '#ffd94d');
  });
  // trick history + counters
  text(ctx, 'TRICK HISTORY', 1124, 472, 12.5, '#ffd94d');
  const hist = G.history.slice(-10);
  hist.forEach((hst, i) => {
    const cx = 1012 + i * 25;
    ctx.beginPath(); ctx.arc(cx, 494, 10.5, 0, Math.PI * 2);
    ctx.fillStyle = hst === 'player' ? '#22b84f' : hst === 'rival' ? '#e03a2f' : '#a98f66';
    ctx.fill();
    ctx.lineWidth = 1.6; ctx.strokeStyle = '#fff3b0'; ctx.stroke();
    text(ctx, hst === 'player' ? 'W' : hst === 'rival' ? 'L' : '–', cx, 494.5, 11, '#fff');
  });
  if (!hist.length) text(ctx, 'no tricks yet — play a card!', 1124, 494, 13, '#e8d5ae');
  text(ctx, `duel ${G.duelNo} · trick ${G.trickNo} · tricks ${G.tricksWon}–${G.tricksLost}`, 1124, 518, 14, '#fff3d6');
}
function drawCallout(ctx, G, t) {
  if (!G.callout || G.calloutT <= 0) return;
  const a = clamp(G.calloutT / 0.35, 0, 1) * clamp((1.6 - G.calloutT) / 0.18, 0, 1);
  const pop = 1 + 0.28 * Math.max(0, G.calloutT - 1.35) / 0.25;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.translate(640, 216); ctx.scale(pop, pop);
  ctx.font = `bold 44px ${FONT}`;
  const w = ctx.measureText(G.callout).width + 72;
  // ribbon banner with side tails
  ctx.fillStyle = '#a82e04';
  for (const sx of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(sx * (w / 2 - 6), -26); ctx.lineTo(sx * (w / 2 + 34), -34);
    ctx.lineTo(sx * (w / 2 + 22), 0); ctx.lineTo(sx * (w / 2 + 34), 34);
    ctx.lineTo(sx * (w / 2 - 6), 26); ctx.closePath(); ctx.fill();
  }
  rr(ctx, -w / 2, -35, w, 70, 18);
  const g = ctx.createLinearGradient(0, -35, 0, 35);
  g.addColorStop(0, '#ff7a1f'); g.addColorStop(1, '#c93a22');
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
