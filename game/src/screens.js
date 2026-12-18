// Title, win, loss and tournament-bracket screens.
'use strict';
function drawTitle(ctx, G, t) {
  drawTavern(ctx, t);
  // logo
  drawSuitShape(ctx, 'flame', 640, 108, 44, '#ff8c42');
  textShadow(ctx, 'EMBERFALL DUEL', 640, 178, 76, '#ffd94d');
  textShadow(ctx, '· THE LANTERN TABLE ·', 640, 226, 26, '#ffe3b3');
  text(ctx, 'Outplay 8 rival keepers. Drain their lanterns. Keep yours burning.', 640, 262, 19, '#fff3d6');
  // rival ladder portraits
  RIVALS.forEach((r, i) => {
    const x = 196 + i * 127, y = 356;
    drawPortrait(ctx, r, x, y, 52, G.beaten[i] ? 'defeated' : 'idle', t + i);
    text(ctx, r.name.split(' ').slice(-1)[0], x, y + 76, 15, '#ffe3b3');
    if (G.beaten[i]) text(ctx, '✓ BEATEN', x, y + 96, 12, '#7be495');
  });
  // mode buttons
  MODES.forEach((m, i) => {
    drawButton(ctx, G, 'mode:' + m.id, 150 + i * 252, 492, 232, 74, m.name, m.desc);
  });
  // how to play strip
  panel(ctx, 150, 584, 980, 108);
  text(ctx, 'HOW TO PLAY', 640, 606, 16, '#ffd94d');
  text(ctx, 'Click a card to play it — higher value wins the trick, trump suit beats all. Winning drains the rival lantern;',
    640, 632, 16.5, '#fff3d6');
  text(ctx, 'empty it to win the duel. 52 cards: 4 suits × 10 + 12 power cards (REVERSE · STEAL · SHIELD · DOUBLE · PEEK · WILD).',
    640, 656, 16.5, '#fff3d6');
  text(ctx, `best score ${G.best}   ·   medals ${G.medals.filter(Boolean).length}/12   ·   M mute`, 640, 680, 14, '#d8c39a');
}
function statCell(ctx, x, y, w, label, value) {
  rr(ctx, x, y, w, 74, 12);
  ctx.fillStyle = 'rgba(38,20,9,0.9)'; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(217,164,65,0.8)'; ctx.stroke();
  textShadow(ctx, value, x + w / 2, y + 26, 30, '#ffd94d');
  text(ctx, label, x + w / 2, y + 56, 13, '#ffe3b3');
}
function drawEndScreen(ctx, G, t, won) {
  drawTavern(ctx, t);
  ctx.fillStyle = 'rgba(16,7,2,0.55)'; ctx.fillRect(0, 0, W, H);
  const r = G.rival;
  textShadow(ctx, won ? '🏮 LANTERN SNUFFED!' : '🕯 YOUR LANTERN DIES…', 640, 92, 58,
    won ? '#ffd94d' : '#c9b8a3');
  text(ctx, won ? `${r.name} bows to the new keeper of the table.` : `${r.name} keeps the table tonight.`,
    640, 140, 20, '#fff3d6');
  drawPortrait(ctx, r, 640, 268, 92, won ? 'defeated' : 'happy', t);
  text(ctx, `“${won ? '…well played, keeper.' : r.quote}”`, 640, 392, 18, '#ffe3b3');
  const grade = !won ? '—' : G.playerOil >= 30 ? 'S' : G.playerOil >= 20 ? 'A' : G.playerOil >= 10 ? 'B' : 'C';
  if (won) {
    ctx.beginPath(); ctx.arc(788, 268, 44, 0, Math.PI * 2);
    ctx.fillStyle = '#b9770e'; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#ffd94d'; ctx.stroke();
    textShadow(ctx, grade, 788, 262, 48, '#ffffff');
    text(ctx, 'GRADE', 788, 296, 12, '#ffe3b3');
    for (let i = 0; i < 5; i++)
      text(ctx, '★', 732 + i * 34, 352, 26, i < (grade === 'S' ? 5 : grade === 'A' ? 4 : grade === 'B' ? 3 : 2) ? '#ffd94d' : 'rgba(255,255,255,0.25)');
  }
  const stats = [
    ['SCORE', String(G.score)],
    ['TRICKS WON', `${G.tricksWon}–${G.tricksLost}`],
    ['BEST COMBO', 'x' + Math.max(1, G.bestCombo)],
    ['OIL LEFT', String(Math.max(0, Math.round(G.playerOil)))],
  ];
  stats.forEach(([label, value], i) => statCell(ctx, 280 + i * 188, 428, 172, label, value));
  // medals row
  text(ctx, 'MEDALS', 640, 540, 14, '#d9a441');
  MEDALS.forEach((m, i) => {
    const x = 340 + i * 55;
    ctx.beginPath(); ctx.arc(x, 572, 19, 0, Math.PI * 2);
    ctx.fillStyle = G.medals[i] ? '#b9770e' : 'rgba(255,255,255,0.12)'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = G.medals[i] ? '#ffd94d' : 'rgba(217,164,65,0.4)'; ctx.stroke();
    text(ctx, G.medals[i] ? '🏅' : '·', x, 573, 17, '#fff');
  });
  text(ctx, `medals ${G.medals.filter(Boolean).length}/12 · best score ${G.best}`, 640, 608, 14, '#d8c39a');
  if (won && G.hasNext) drawButton(ctx, G, 'next', 400, 636, 220, 58, 'NEXT RIVAL ▶');
  else if (!won) drawButton(ctx, G, 'rematch', 400, 636, 220, 58, 'REMATCH');
  else drawButton(ctx, G, 'again', 400, 636, 220, 58, 'PLAY AGAIN');
  drawButton(ctx, G, 'menu', 660, 636, 220, 58, 'MENU', null, '#5d4037');
}
function drawBracket(ctx, G, t) {
  drawTavern(ctx, t);
  ctx.fillStyle = 'rgba(16,7,2,0.6)'; ctx.fillRect(0, 0, W, H);
  textShadow(ctx, '🏆 LANTERN TOURNAMENT', 640, 70, 46, '#ffd94d');
  text(ctx, 'Beat your bracket rival to advance. The Lantern Lord waits in the final.', 640, 112, 18, '#fff3d6');
  // quarter-final pairs (you vs rivalIdx), semis, final silhouettes
  const rounds = [
    { label: 'QUARTER-FINAL', names: ['YOU', RIVALS[G.rivalIdx].name] },
    { label: 'SEMI-FINAL', names: ['Winner QF', '???'] },
    { label: 'FINAL', names: ['Winner SF', 'Lord Emberfall'] },
  ];
  rounds.forEach((rd, ri) => {
    const x = 210 + ri * 330;
    text(ctx, rd.label, x + 120, 168, 17, '#d9a441');
    rd.names.forEach((nm, ni) => {
      const y = 210 + ni * 190 + ri * 60;
      panel(ctx, x, y, 240, 130);
      if (ri === 0 && ni === 1) drawPortrait(ctx, RIVALS[G.rivalIdx], x + 62, y + 65, 46, 'idle', t);
      else if (ri === 2 && ni === 1) drawPortrait(ctx, RIVALS[7], x + 62, y + 65, 46, 'idle', t);
      else drawSuitShape(ctx, 'flame', x + 62, y + 65, 30, '#ff8c42');
      text(ctx, nm, x + 152, y + 52, 19, '#ffd94d');
      text(ctx, ri === 0 && ni === 0 ? 'the challenger' : ri === 0 ? RIVALS[G.rivalIdx].title : 'to be decided',
        x + 152, y + 80, 13, '#ffe3b3');
      if (ni === 0) text(ctx, 'VS', x + 120, y + 160, 22, '#ff8c42');
    });
    if (ri < 2) {
      ctx.strokeStyle = 'rgba(255,217,77,0.7)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x + 240, 380); ctx.lineTo(x + 330, 380); ctx.stroke();
      text(ctx, '▶', x + 285, 380, 22, '#ffd94d');
    }
  });
  drawButton(ctx, G, 'start-duel', 500, 622, 280, 62, 'START DUEL ▶');
  drawButton(ctx, G, 'menu', 60, 622, 160, 62, 'MENU', null, '#5d4037');
}
