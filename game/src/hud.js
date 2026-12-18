// HUD panels for the duel: rival card, legend, combo, history, buttons, callouts.
'use strict';
function panel(ctx, x, y, w, h) {
  rr(ctx, x, y, w, h, 14);
  ctx.fillStyle = 'rgba(38,20,9,0.88)'; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(217,164,65,0.8)'; ctx.stroke();
}
function drawButton(ctx, G, id, x, y, w, h, label, sub = null, accent = '#b9770e') {
  const hov = G.mouse.x >= x && G.mouse.x <= x + w && G.mouse.y >= y && G.mouse.y <= y + h;
  rr(ctx, x, y, w, h, 12);
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, hov ? '#e8a33d' : accent); g.addColorStop(1, hov ? '#b9770e' : '#7a4d08');
  ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffd94d'; ctx.stroke();
  textShadow(ctx, label, x + w / 2, y + h / 2 - (sub ? 11 : 0), Math.min(24, w / 7.5), '#fff8ea');
  if (sub) text(ctx, sub, x + w / 2, y + h / 2 + 15, 13, '#ffe3b3');
  G.buttons.push({ id, x, y, w, h });
}
function drawTopBar(ctx, G) {
  ctx.fillStyle = 'rgba(26,13,5,0.92)'; ctx.fillRect(0, 0, W, 54);
  ctx.fillStyle = '#d9a441'; ctx.fillRect(0, 54, W, 3);
  drawSuitShape(ctx, 'flame', 34, 27, 17, '#ff8c42');
  text(ctx, 'EMBERFALL DUEL', 58, 27, 23, '#ffd94d', 'left');
  text(ctx, G.modeName, 300, 27, 16, '#ffe3b3', 'left');
  text(ctx, `SCORE ${G.score}`, 640, 27, 22, '#ffffff');
  text(ctx, `BEST ${G.best}`, 800, 27, 15, '#d8c39a');
  // trump indicator
  const tr = SUIT_BY_ID[G.trump];
  text(ctx, 'TRUMP', 1020, 27, 15, '#ffe3b3', 'right');
  drawSuitShape(ctx, tr.shape, 1052, 27, 16, tr.color === '#d9a012' ? '#ffd94d' : tr.light);
  text(ctx, tr.name.toUpperCase(), 1076, 27, 19, tr.light, 'left');
  text(ctx, G.muted ? 'M: unmute' : 'M: mute', 1256, 27, 13, '#a98f66', 'right');
}
function drawRivalPanel(ctx, G, t) {
  const r = G.rival;
  panel(ctx, 14, 66, 212, 452);
  const mood = G.rivalMood;
  drawPortrait(ctx, r, 120, 158, 74, mood, t);
  textShadow(ctx, r.name, 120, 256, 20, '#ffd94d');
  text(ctx, r.title, 120, 280, 14, '#ffe3b3');
  const fav = SUIT_BY_ID[r.suit];
  drawSuitShape(ctx, fav.shape, 62, 306, 13, fav.light);
  text(ctx, `favours ${fav.name}`, 82, 306, 14, '#fff3d6', 'left');
  text(ctx, `“${r.quote}”`, 120, 332, 13.5, '#d8c39a');
  // intent bubble
  rr(ctx, 34, 350, 172, 40, 12);
  ctx.fillStyle = 'rgba(255,248,234,0.95)'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(104, 350); ctx.lineTo(120, 332); ctx.lineTo(132, 350); ctx.closePath();
  ctx.fillStyle = 'rgba(255,248,234,0.95)'; ctx.fill();
  text(ctx, `${G.intent.icon} ${G.intent.label}`, 120, 370, 15, '#4a2a12');
  // ladder progress
  text(ctx, 'KEEPER LADDER', 120, 412, 13, '#d9a441');
  for (let i = 0; i < 8; i++) {
    const cx = 44 + i * 22, cy = 438;
    ctx.beginPath(); ctx.arc(cx, cy, 9, 0, Math.PI * 2);
    ctx.fillStyle = G.beaten[i] ? '#2e9e4f' : (i === G.rivalIdx ? '#ffd94d' : 'rgba(255,255,255,0.22)');
    ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = '#d9a441'; ctx.stroke();
    if (G.beaten[i]) text(ctx, '✓', cx, cy, 11, '#fff');
    else text(ctx, String(i + 1), cx, cy, 10, i === G.rivalIdx ? '#4a2a12' : '#ffe3b3');
  }
  text(ctx, `duel ${G.duelNo} · trick ${G.trickNo}`, 120, 472, 14, '#ffe3b3');
  text(ctx, `tricks won ${G.tricksWon}–${G.tricksLost}`, 120, 496, 14, '#fff3d6');
}
function drawRightPanel(ctx, G) {
  panel(ctx, 1054, 66, 212, 452);
  text(ctx, 'POWER CARDS', 1160, 90, 15, '#ffd94d');
  POWERS.forEach((p, i) => {
    const y = 118 + i * 34;
    rr(ctx, 1070, y - 14, 180, 29, 8);
    ctx.fillStyle = p.color; ctx.fill();
    text(ctx, p.icon, 1092, y, 17, '#fff');
    text(ctx, p.name, 1112, y - 6, 13.5, '#ffffff', 'left');
    text(ctx, p.text, 1112, y + 8, 10.5, 'rgba(255,255,255,0.85)', 'left');
  });
  // combo meter
  const cy = 340;
  text(ctx, 'COMBO STREAK', 1160, cy, 14, '#d9a441');
  for (let i = 0; i < 5; i++) {
    const cx = 1096 + i * 32;
    drawSuitShape(ctx, 'flame', cx, cy + 30, 13, i < Math.min(G.combo, 5) ? '#ff8c42' : 'rgba(255,255,255,0.18)');
  }
  text(ctx, G.combo > 1 ? `COMBO x${G.combo}` : 'win tricks to build fire', 1160, cy + 62, 15,
    G.combo > 1 ? '#ffd94d' : '#d8c39a');
  // trick history
  text(ctx, 'TRICK HISTORY', 1160, 440, 13, '#d9a441');
  const hist = G.history.slice(-8);
  hist.forEach((hst, i) => {
    const cx = 1086 + i * 21;
    ctx.beginPath(); ctx.arc(cx, 466, 8.5, 0, Math.PI * 2);
    ctx.fillStyle = hst === 'player' ? '#2e9e4f' : hst === 'rival' ? '#c0392b' : '#a98f66';
    ctx.fill();
    text(ctx, hst === 'player' ? 'W' : hst === 'rival' ? 'L' : '–', cx, 466, 10, '#fff');
  });
  text(ctx, `🏅 medals ${G.medals.filter(Boolean).length}/12`, 1160, 498, 14, '#ffe3b3');
}
function drawCallout(ctx, G, t) {
  if (!G.callout || G.calloutT <= 0) return;
  const a = clamp(G.calloutT / 0.35, 0, 1) * clamp((1.6 - G.calloutT) / 0.18, 0, 1);
  const pop = 1 + 0.25 * Math.max(0, G.calloutT - 1.35) / 0.25;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.translate(640, 232); ctx.scale(pop, pop);
  ctx.font = `bold 46px ${FONT}`;
  const w = ctx.measureText(G.callout).width + 64;
  rr(ctx, -w / 2, -36, w, 72, 18);
  ctx.fillStyle = 'rgba(58,26,8,0.92)'; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#ffd94d'; ctx.stroke();
  textShadow(ctx, G.callout, 0, 2, 46, G.calloutColor || '#ffd94d');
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
