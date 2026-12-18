// Title, win, loss and tournament-bracket screens on the festival stage.
'use strict';
function drawTitle(ctx, G, t) {
  drawFestival(ctx, t);
  // logo with flame crest and ribbon
  const glow = ctx.createRadialGradient(640, 120, 10, 640, 120, 280);
  glow.addColorStop(0, 'rgba(255,120,190,0.55)'); glow.addColorStop(1, 'rgba(255,120,190,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(640, 120, 280, 0, Math.PI * 2); ctx.fill();
  drawSuitShape(ctx, 'flame', 640, 96, 46, '#ff7a1f');
  textShadow(ctx, 'EMBERFALL DUEL', 640, 172, 84, '#ffd94d');
  rr(ctx, 440, 204, 400, 40, 20);
  ctx.fillStyle = '#e91e63'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#ffd94d'; ctx.stroke();
  textShadow(ctx, '· THE LANTERN TABLE ·', 640, 225, 25, '#ffffff');
  textShadow(ctx, 'Outplay 8 rival keepers. Drain their lanterns. Keep yours burning.', 640, 272, 20, '#fff8ea');
  // rival ladder portraits, big
  RIVALS.forEach((r, i) => {
    const x = 190 + i * 129, y = 362;
    drawPortrait(ctx, r, x, y, 56, G.beaten[i] ? 'defeated' : 'idle', t + i);
    text(ctx, String(i + 1), x - 44, y - 44, 17, '#ffd94d');
    textShadow(ctx, r.name.split(' ').slice(-1)[0], x, y + 78, 16, '#fff3d6');
    if (G.beaten[i]) text(ctx, '✓ BEATEN', x, y + 98, 12.5, '#7be495');
  });
  // mode buttons in festival colours (positions kept for input/playtest)
  const modeCols = ['#ff4d00', '#0091ea', '#e91e63', '#00a152'];
  MODES.forEach((m, i) => {
    drawButton(ctx, G, 'mode:' + m.id, 150 + i * 252, 492, 232, 74, m.name, m.desc, modeCols[i]);
  });
  // how to play strip with suit chips
  panel(ctx, 150, 582, 980, 118);
  text(ctx, 'HOW TO PLAY', 640, 602, 16, '#ffd94d');
  SUITS.forEach((s, i) => {
    const x = 268 + i * 248;
    rr(ctx, x - 86, 614, 172, 34, 17);
    ctx.fillStyle = s.dark; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = s.light; ctx.stroke();
    drawSuitShape(ctx, s.shape, x - 58, 631, 13, '#ffffff');
    text(ctx, s.name.toUpperCase(), x + 12, 631, 16, '#ffffff');
  });
  text(ctx, 'Click a card — higher value wins the trick, trump beats all. 52 cards: 4 suits × 10 + 12 power cards.',
    640, 662, 16, '#fff3d6');
  text(ctx, `best score ${G.best}   ·   medals ${G.medals.filter(Boolean).length}/12   ·   M mute`, 640, 684, 13.5, '#e8d5ae');
}
function statCell(ctx, x, y, w, label, value) {
  rr(ctx, x, y, w, 78, 12);
  const g = ctx.createLinearGradient(0, y, 0, y + 78);
  g.addColorStop(0, 'rgba(69,39,160,0.96)'); g.addColorStop(1, 'rgba(24,8,64,0.96)');
  ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffd94d'; ctx.stroke();
  textShadow(ctx, value, x + w / 2, y + 28, 32, '#ffd94d');
  text(ctx, label, x + w / 2, y + 60, 13, '#ffe3b3');
}
function drawEndScreen(ctx, G, t, won) {
  drawFestival(ctx, t);
  ctx.fillStyle = won ? 'rgba(60,8,80,0.34)' : 'rgba(10,6,40,0.55)';
  ctx.fillRect(0, 0, W, H);
  const r = G.rival;
  if (won) {
    // confetti sparkles
    for (let i = 0; i < 56; i++) {
      const cx = (i * 173 + Math.sin(t * 2 + i) * 14) % W;
      const cy = (i * 97 + t * 46) % 430;
      ctx.fillStyle = ['#ffd94d', '#ff5ca8', '#00e5ff', '#8ff0ae', '#ff8c42'][i % 5];
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 2 + i);
      ctx.fillRect(-5, -2.5, 10, 5); ctx.restore();
    }
  }
  textShadow(ctx, won ? 'LANTERN SNUFFED!' : 'YOUR LANTERN DIES…', 640, 88, 62,
    won ? '#ffd94d' : '#d8c9e8');
  textShadow(ctx, won ? `${r.name} bows to the new keeper of the table.` : `${r.name} keeps the table tonight.`,
    640, 138, 21, '#fff8ea');
  drawPortrait(ctx, r, 640, 278, 96, won ? 'defeated' : 'happy', t);
  text(ctx, `“${won ? '…well played, keeper.' : r.quote}”`, 640, 402, 18, '#ffe3b3');
  const grade = !won ? '—' : G.playerOil >= 30 ? 'S' : G.playerOil >= 20 ? 'A' : G.playerOil >= 10 ? 'B' : 'C';
  if (won) {
    // big grade medal with ribbon
    ctx.fillStyle = '#e91e63';
    ctx.beginPath(); ctx.moveTo(772, 300); ctx.lineTo(796, 300); ctx.lineTo(788, 356); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(796, 300); ctx.lineTo(820, 300); ctx.lineTo(804, 356); ctx.closePath(); ctx.fill();
    const mg = ctx.createRadialGradient(780, 248, 6, 796, 264, 52);
    mg.addColorStop(0, '#ffe89a'); mg.addColorStop(1, '#e08a00');
    ctx.beginPath(); ctx.arc(796, 264, 48, 0, Math.PI * 2);
    ctx.fillStyle = mg; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#fff3b0'; ctx.stroke();
    textShadow(ctx, grade, 796, 258, 52, '#ffffff');
    text(ctx, 'GRADE', 796, 292, 12, '#6b4a00');
    for (let i = 0; i < 5; i++)
      text(ctx, '★', 736 + i * 36, 352, 28, i < (grade === 'S' ? 5 : grade === 'A' ? 4 : grade === 'B' ? 3 : 2) ? '#ffd94d' : 'rgba(255,255,255,0.28)');
  }
  const stats = [
    ['SCORE', String(G.score)],
    ['TRICKS WON', `${G.tricksWon}–${G.tricksLost}`],
    ['BEST COMBO', 'x' + Math.max(1, G.bestCombo)],
    ['OIL LEFT', String(Math.max(0, Math.round(G.playerOil)))],
  ];
  stats.forEach(([label, value], i) => statCell(ctx, 280 + i * 188, 426, 172, label, value));
  text(ctx, 'MEDALS', 640, 538, 14, '#ffd94d');
  MEDALS.forEach((m, i) => {
    const x = 340 + i * 55;
    ctx.beginPath(); ctx.arc(x, 570, 20, 0, Math.PI * 2);
    ctx.fillStyle = G.medals[i] ? '#e08a00' : 'rgba(255,255,255,0.14)'; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = G.medals[i] ? '#ffd94d' : 'rgba(255,217,77,0.45)'; ctx.stroke();
    text(ctx, G.medals[i] ? '🏅' : '·', x, 571, 18, '#fff');
  });
  text(ctx, `medals ${G.medals.filter(Boolean).length}/12 · best score ${G.best}`, 640, 606, 14, '#e8d5ae');
  if (won && G.hasNext) drawButton(ctx, G, 'next', 400, 636, 220, 58, 'NEXT RIVAL ▶');
  else if (!won) drawButton(ctx, G, 'rematch', 400, 636, 220, 58, 'REMATCH');
  else drawButton(ctx, G, 'again', 400, 636, 220, 58, 'PLAY AGAIN');
  drawButton(ctx, G, 'menu', 660, 636, 220, 58, 'MENU', null, '#0091ea');
}
function drawBracket(ctx, G, t) {
  drawFestival(ctx, t);
  ctx.fillStyle = 'rgba(24,8,64,0.45)'; ctx.fillRect(0, 0, W, H);
  textShadow(ctx, '🏆 LANTERN TOURNAMENT', 640, 68, 50, '#ffd94d');
  textShadow(ctx, 'Beat your bracket rival to advance. The Lantern Lord waits in the final.', 640, 112, 19, '#fff8ea');
  const rounds = [
    { label: 'QUARTER-FINAL', names: ['YOU', RIVALS[G.rivalIdx].name] },
    { label: 'SEMI-FINAL', names: ['Winner QF', '???'] },
    { label: 'FINAL', names: ['Winner SF', 'Lord Emberfall'] },
  ];
  rounds.forEach((rd, ri) => {
    const x = 210 + ri * 330;
    rr(ctx, x + 30, 142, 180, 34, 17);
    ctx.fillStyle = ri === 2 ? '#e91e63' : '#0091ea'; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffd94d'; ctx.stroke();
    text(ctx, rd.label, x + 120, 159, 16, '#ffffff');
    rd.names.forEach((nm, ni) => {
      const y = 206 + ni * 196 + ri * 58;
      panel(ctx, x, y, 240, 136);
      if (ri === 0 && ni === 1) drawPortrait(ctx, RIVALS[G.rivalIdx], x + 64, y + 68, 50, 'idle', t);
      else if (ri === 2 && ni === 1) drawPortrait(ctx, RIVALS[7], x + 64, y + 68, 50, 'idle', t);
      else drawSuitShape(ctx, 'flame', x + 64, y + 68, 32, '#ff8c42');
      text(ctx, nm, x + 156, y + 54, 19, '#ffd94d');
      text(ctx, ri === 0 && ni === 0 ? 'the challenger' : ri === 0 ? RIVALS[G.rivalIdx].title : 'to be decided',
        x + 156, y + 84, 13, '#ffe3b3');
      if (ni === 0) textShadow(ctx, 'VS', x + 120, y + 166, 24, '#ff8c42');
    });
    if (ri < 2) {
      ctx.strokeStyle = 'rgba(255,217,77,0.85)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x + 240, 386); ctx.lineTo(x + 330, 386); ctx.stroke();
      text(ctx, '▶', x + 285, 386, 24, '#ffd94d');
    }
  });
  drawButton(ctx, G, 'start-duel', 500, 622, 280, 62, 'START DUEL ▶');
  drawButton(ctx, G, 'menu', 60, 622, 160, 62, 'MENU', null, '#0091ea');
}
