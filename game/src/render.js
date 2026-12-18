// All painting: festival-night stage, suit shapes, cream-slab cards, masked
// rival portraits, paper lanterns, fireworks. v4 final overhaul.
'use strict';
function drawSuitShape(ctx, shape, x, y, size, color) {
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = color; ctx.strokeStyle = color;
  const s = size;
  if (shape === 'flame') {
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.75, -s * 0.25, s * 0.62, s * 0.45, s * 0.34, s * 0.78);
    ctx.bezierCurveTo(s * 0.12, s, -s * 0.12, s, -s * 0.34, s * 0.78);
    ctx.bezierCurveTo(-s * 0.62, s * 0.45, -s * 0.75, -s * 0.25, 0, -s);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,244,200,0.95)';
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.25);
    ctx.bezierCurveTo(s * 0.34, s * 0.15, s * 0.3, s * 0.6, 0, s * 0.8);
    ctx.bezierCurveTo(-s * 0.3, s * 0.6, -s * 0.34, s * 0.15, 0, -s * 0.25);
    ctx.fill();
  } else if (shape === 'wave') {
    ctx.lineWidth = s * 0.36; ctx.lineCap = 'round';
    for (const dy of [-s * 0.42, s * 0.18]) {
      ctx.beginPath();
      ctx.moveTo(-s, dy);
      ctx.bezierCurveTo(-s * 0.5, dy - s * 0.55, -s * 0.1, dy + s * 0.35, s * 0.35, dy - s * 0.1);
      ctx.bezierCurveTo(s * 0.65, dy - s * 0.42, s * 0.85, dy - s * 0.3, s, dy - s * 0.55);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(s * 0.72, -s * 0.78, s * 0.2, 0, Math.PI * 2); ctx.fill();
  } else if (shape === 'leaf') {
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.95, -s * 0.35, s * 0.8, s * 0.55, 0, s * 0.85);
    ctx.bezierCurveTo(-s * 0.8, s * 0.55, -s * 0.95, -s * 0.35, 0, -s);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = s * 0.12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -s * 0.8); ctx.quadraticCurveTo(s * 0.12, 0, 0, s * 0.95); ctx.stroke();
    ctx.fillStyle = color;
    for (const [tx, ty, a] of [[-s * 0.72, -s * 0.1, -0.9], [s * 0.72, s * 0.25, 0.9]]) {
      ctx.save(); ctx.translate(tx, ty); ctx.rotate(a);
      ctx.beginPath(); ctx.moveTo(0, -s * 0.34); ctx.lineTo(s * 0.16, s * 0.1); ctx.lineTo(-s * 0.16, s * 0.1);
      ctx.closePath(); ctx.fill(); ctx.restore();
    }
  } else { // spark / star
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 - Math.PI / 2;
      const rad = i % 2 === 0 ? s : s * 0.34;
      const px = Math.cos(ang) * rad, py = Math.sin(ang) * rad;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath(); ctx.arc(0, 0, s * 0.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
// Face-up card centred x,y: bright cream slab, gold trim, saturated suit band,
// giant numeral + giant centre shape — legible at thumbnail size.
function drawCardFace(ctx, card, x, y, w, h, opts = {}) {
  ctx.save(); ctx.translate(x, y);
  if (opts.rot) ctx.rotate(opts.rot);
  ctx.shadowColor = 'rgba(5,0,40,0.65)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, '#fffef8'); grad.addColorStop(1, '#ffedc9');
  rr(ctx, -w / 2, -h / 2, w, h, 15); ctx.fillStyle = grad; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  if (card.kind === 'suit') {
    const s = SUIT_BY_ID[card.suit];
    ctx.save();
    rr(ctx, -w / 2, -h / 2, w, h, 15); ctx.clip();
    const band = ctx.createLinearGradient(0, -h / 2, 0, -h / 2 + h * 0.32);
    band.addColorStop(0, s.color); band.addColorStop(1, s.dark);
    ctx.fillStyle = band; ctx.fillRect(-w / 2, -h / 2, w, h * 0.32);
    ctx.fillStyle = '#ffd94d'; ctx.fillRect(-w / 2, -h / 2 + h * 0.32, w, 4);
    // confetti dots in the cream field
    ctx.globalAlpha = 0.16; ctx.fillStyle = s.color;
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.arc(((i * 41) % 84 - 42) / 100 * w, h * (0.02 + (i % 4) * 0.11), 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    textShadow(ctx, String(card.value), -w * 0.27, -h * 0.34, w * 0.44, '#ffffff');
    drawSuitShape(ctx, s.shape, w * 0.28, -h * 0.34, w * 0.18, '#ffffff');
    ctx.beginPath(); ctx.arc(0, h * 0.11, w * 0.41, 0, Math.PI * 2);
    ctx.fillStyle = s.light; ctx.globalAlpha = 0.6; ctx.fill(); ctx.globalAlpha = 1;
    ctx.lineWidth = 3; ctx.strokeStyle = s.color; ctx.stroke();
    drawSuitShape(ctx, s.shape, 0, h * 0.11, w * 0.35, s.color);
    textShadow(ctx, String(card.value), w * 0.31, h * 0.37, w * 0.36, s.dark);
    text(ctx, s.name.toUpperCase(), -w * 0.23, h * 0.43, w * 0.15, s.dark);
    ctx.lineWidth = opts.trump ? 7 : 4.5;
    ctx.strokeStyle = opts.trump ? '#ffd94d' : s.dark;
    rr(ctx, -w / 2 + 2, -h / 2 + 2, w - 4, h - 4, 13); ctx.stroke();
    ctx.lineWidth = 1.8; ctx.strokeStyle = 'rgba(212,160,32,0.8)';
    rr(ctx, -w / 2 + 8, -h / 2 + 8, w - 16, h - 16, 10); ctx.stroke();
    if (opts.trump) {
      rr(ctx, -w * 0.34, -h / 2 - 13, w * 0.68, 26, 13);
      ctx.fillStyle = '#ffd94d'; ctx.fill();
      ctx.lineWidth = 2.5; ctx.strokeStyle = '#96690a'; ctx.stroke();
      text(ctx, '★ TRUMP', 0, -h / 2, w * 0.15, '#6b4a00');
    }
  } else {
    const p = POWER_BY_ID[card.power];
    const g2 = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
    g2.addColorStop(0, p.color); g2.addColorStop(1, '#24064a');
    rr(ctx, -w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 13); ctx.fillStyle = g2; ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 12; i++) {
      const sx = ((i * 37) % 90 - 45) / 100 * w, sy = ((i * 53) % 90 - 45) / 100 * h;
      ctx.beginPath(); ctx.arc(sx, sy, 2.3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.lineWidth = 5; ctx.strokeStyle = '#ffd94d';
    rr(ctx, -w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 13); ctx.stroke();
    rr(ctx, -w * 0.36, -h * 0.47, w * 0.72, h * 0.13, 10);
    ctx.fillStyle = '#ffd94d'; ctx.fill();
    text(ctx, '★ POWER ★', 0, -h * 0.405, w * 0.145, '#6b4a00');
    textShadow(ctx, p.icon, 0, -h * 0.10, w * 0.58, '#ffffff');
    ctx.font = `bold ${w * 0.22}px ${FONT}`;
    const nameSize = Math.min(w * 0.22, w * 0.22 * (w * 0.92) / Math.max(1, ctx.measureText(p.name).width));
    textShadow(ctx, p.name, 0, h * 0.19, nameSize, '#ffd94d');
    ctx.font = `bold ${w * 0.11}px ${FONT}`; ctx.fillStyle = '#fff3d6'; ctx.textAlign = 'center';
    const words = p.text.split(' '); let line = '', ly = h * 0.31;
    for (const word of words) {
      if ((line + ' ' + word).trim().length > 13) { ctx.fillText(line.trim(), 0, ly); ly += w * 0.135; line = word; }
      else line += ' ' + word;
    }
    if (line.trim()) ctx.fillText(line.trim(), 0, ly);
  }
  if (opts.glow) {
    ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,217,77,0.98)';
    rr(ctx, -w / 2 - 4, -h / 2 - 4, w + 8, h + 8, 17); ctx.stroke();
  }
  if (opts.dim) { rr(ctx, -w / 2, -h / 2, w, h, 15); ctx.fillStyle = 'rgba(24,8,64,0.34)'; ctx.fill(); }
  ctx.restore();
}
function drawCardBack(ctx, x, y, w, h, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.shadowColor = 'rgba(5,0,40,0.65)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 7;
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  g.addColorStop(0, '#7b1fa2'); g.addColorStop(0.55, '#4527a0'); g.addColorStop(1, '#1a0b4a');
  rr(ctx, -w / 2, -h / 2, w, h, 14); ctx.fillStyle = g; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.lineWidth = 3.5; ctx.strokeStyle = '#ffd94d';
  rr(ctx, -w / 2 + 7, -h / 2 + 7, w - 14, h - 14, 10); ctx.stroke();
  ctx.lineWidth = 1.8; ctx.strokeStyle = 'rgba(255,217,77,0.55)';
  rr(ctx, -w / 2 + 13, -h / 2 + 13, w - 26, h - 26, 8); ctx.stroke();
  // mini paper lantern at the heart of the back
  const glow = ctx.createRadialGradient(0, -h * 0.08, 2, 0, -h * 0.08, w * 0.58);
  glow.addColorStop(0, 'rgba(255,190,80,0.9)'); glow.addColorStop(1, 'rgba(255,190,80,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, -h * 0.08, w * 0.58, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff8c42';
  ctx.beginPath(); ctx.ellipse(0, -h * 0.08, w * 0.27, h * 0.20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(140,60,0,0.6)'; ctx.lineWidth = 1.8;
  for (const k of [-0.55, 0, 0.55]) {
    ctx.beginPath(); ctx.ellipse(0, -h * 0.08, Math.max(3, w * 0.27 * Math.cos(k * 1.3)), h * 0.20, 0, 0, Math.PI * 2); ctx.stroke();
  }
  drawSuitShape(ctx, 'flame', 0, -h * 0.08, w * 0.15, '#fff3d6');
  text(ctx, 'EMBERFALL', 0, h * 0.34, w * 0.14, '#ffe3b3');
  ctx.restore();
}
// Rival festival-mask character bust centred x,y radius r: plume fan behind,
// suit-colour eye mask with gold trim, sunburst backdrop. mood as before.
function drawPortrait(ctx, rival, x, y, r, mood = 'idle', t = 0) {
  ctx.save(); ctx.translate(x, y);
  const suit = SUIT_BY_ID[rival.suit];
  // plume fan radiating behind the medallion
  const plumeCols = ['#ff4d00', '#ffab00', '#e91e63', '#7b1fa2', '#0091ea', '#00c853'];
  for (let i = 0; i < 11; i++) {
    const a = Math.PI * (0.08 + i * 0.084);
    const px = Math.cos(a) * r * 1.02, py = -Math.sin(a) * r * 1.02;
    ctx.save(); ctx.translate(px, py); ctx.rotate(-a + Math.PI / 2);
    ctx.fillStyle = plumeCols[i % plumeCols.length];
    ctx.globalAlpha = 0.92;
    ctx.beginPath(); ctx.ellipse(0, -r * 0.16, r * 0.085, r * 0.30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.ellipse(0, -r * 0.30, r * 0.035, r * 0.10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, r + 8, 0, Math.PI * 2);
  ctx.fillStyle = '#2a1060'; ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = '#ffd94d'; ctx.stroke();
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.beginPath(); ctx.arc(0, 0, r + 13, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.clip();
  const bg = ctx.createLinearGradient(0, -r, 0, r);
  bg.addColorStop(0, suit.light); bg.addColorStop(0.55, suit.color); bg.addColorStop(1, suit.dark);
  ctx.fillStyle = bg; ctx.fillRect(-r, -r, r * 2, r * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.30)';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + t * 0.05;
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.arc(0, 0, r * 1.5, a, a + 0.13); ctx.closePath(); ctx.fill();
  }
  const bob = Math.sin(t * 2) * r * 0.02;
  // shoulders / outfit with collar + medal
  ctx.fillStyle = rival.outfit;
  ctx.beginPath();
  ctx.moveTo(-r, r); ctx.quadraticCurveTo(-r * 0.88, r * 0.32, -r * 0.40, r * 0.28);
  ctx.lineTo(r * 0.40, r * 0.28); ctx.quadraticCurveTo(r * 0.88, r * 0.32, r, r);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.20)';
  ctx.beginPath(); ctx.moveTo(0, r * 0.34); ctx.lineTo(r * 0.40, r * 0.28);
  ctx.quadraticCurveTo(r * 0.88, r * 0.32, r, r); ctx.lineTo(0, r); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath(); ctx.moveTo(-r * 0.18, r * 0.30); ctx.lineTo(0, r * 0.66); ctx.lineTo(r * 0.18, r * 0.30);
  ctx.closePath(); ctx.fill();
  drawSuitShape(ctx, suit.shape, 0, r * 0.78, r * 0.13, '#ffd94d');
  // neck + head
  ctx.fillStyle = rival.skin;
  ctx.fillRect(-r * 0.13, r * 0.05 + bob, r * 0.26, r * 0.34);
  ctx.beginPath(); ctx.ellipse(0, -r * 0.22 + bob, r * 0.42, r * 0.50, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-r * 0.42, -r * 0.18 + bob, r * 0.09, 0, Math.PI * 2);
  ctx.arc(r * 0.42, -r * 0.18 + bob, r * 0.09, 0, Math.PI * 2); ctx.fill();
  // hair
  ctx.fillStyle = rival.hair;
  if (rival.hairStyle === 'bun') {
    ctx.beginPath(); ctx.arc(0, -r * 0.78 + bob, r * 0.22, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -r * 0.55 + bob, r * 0.44, r * 0.30, 0, Math.PI, Math.PI * 2); ctx.fill();
  } else if (rival.hairStyle === 'long') {
    ctx.fillRect(-r * 0.52, -r * 0.62 + bob, r * 0.20, r * 1.05);
    ctx.fillRect(r * 0.32, -r * 0.62 + bob, r * 0.20, r * 1.05);
    ctx.beginPath(); ctx.ellipse(0, -r * 0.55 + bob, r * 0.45, r * 0.32, 0, Math.PI, Math.PI * 2); ctx.fill();
  } else if (rival.hairStyle === 'spiky') {
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(i * r * 0.17 - r * 0.11, -r * 0.58 + bob);
      ctx.lineTo(i * r * 0.19, -r * (0.95 - Math.abs(i) * 0.09) + bob);
      ctx.lineTo(i * r * 0.17 + r * 0.11, -r * 0.58 + bob);
      ctx.closePath(); ctx.fill();
    }
  } else if (rival.hairStyle === 'mohawk') {
    ctx.beginPath();
    ctx.moveTo(-r * 0.10, -r * 0.55 + bob); ctx.lineTo(0, -r * 1.02 + bob); ctx.lineTo(r * 0.10, -r * 0.55 + bob);
    ctx.closePath(); ctx.fill();
  }
  if (rival.beard) {
    ctx.fillStyle = rival.hair;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.10 + bob, r * 0.36, r * 0.34, 0, 0, Math.PI);
    ctx.fill();
  }
  // festival eye mask in the favoured suit colour, gold trim + gem
  const eyeY = -r * 0.26 + bob, eyeDX = r * 0.17;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-r * 0.46, eyeY - r * 0.04);
  ctx.quadraticCurveTo(-r * 0.30, eyeY - r * 0.24, 0, eyeY - r * 0.17);
  ctx.quadraticCurveTo(r * 0.30, eyeY - r * 0.24, r * 0.46, eyeY - r * 0.04);
  ctx.quadraticCurveTo(r * 0.30, eyeY + r * 0.17, 0, eyeY + r * 0.11);
  ctx.quadraticCurveTo(-r * 0.30, eyeY + r * 0.17, -r * 0.46, eyeY - r * 0.04);
  ctx.closePath();
  const mg = ctx.createLinearGradient(-r * 0.46, 0, r * 0.46, 0);
  mg.addColorStop(0, suit.dark); mg.addColorStop(0.5, suit.color); mg.addColorStop(1, suit.dark);
  ctx.fillStyle = mg; ctx.fill();
  ctx.lineWidth = r * 0.035; ctx.strokeStyle = '#ffd94d'; ctx.stroke();
  ctx.fillStyle = 'rgba(255,217,77,0.95)';
  for (const gx of [-0.38, -0.30, 0.30, 0.38]) {
    ctx.beginPath(); ctx.arc(gx * r, eyeY - r * 0.10, r * 0.028, 0, Math.PI * 2); ctx.fill();
  }
  drawSuitShape(ctx, suit.shape, 0, eyeY - r * 0.13, r * 0.075, '#ffd94d');
  ctx.restore();
  // eyes through the mask
  if (mood === 'defeated') {
    ctx.strokeStyle = '#fff'; ctx.lineWidth = r * 0.05; ctx.lineCap = 'round';
    for (const sx of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(sx * eyeDX - r * 0.07, eyeY - r * 0.07); ctx.lineTo(sx * eyeDX + r * 0.07, eyeY + r * 0.07);
      ctx.moveTo(sx * eyeDX + r * 0.07, eyeY - r * 0.07); ctx.lineTo(sx * eyeDX - r * 0.07, eyeY + r * 0.07);
      ctx.stroke();
    }
  } else {
    for (const sx of [-1, 1]) {
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.ellipse(sx * eyeDX, eyeY, r * 0.095, r * 0.115, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1a0b2e';
      ctx.beginPath(); ctx.arc(sx * eyeDX, eyeY + r * 0.01, r * 0.05, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(sx * eyeDX + r * 0.02, eyeY - r * 0.03, r * 0.018, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (rival.glasses) {
    ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = r * 0.035;
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * eyeDX, eyeY, r * 0.15, 0, Math.PI * 2); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-eyeDX + r * 0.15, eyeY); ctx.lineTo(eyeDX - r * 0.15, eyeY); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = r * 0.035; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -r * 0.16 + bob); ctx.lineTo(r * 0.04, -r * 0.02 + bob); ctx.stroke();
  ctx.strokeStyle = '#7a3b2e'; ctx.lineWidth = r * 0.052;
  ctx.beginPath();
  if (mood === 'happy') ctx.arc(0, r * 0.02 + bob, r * 0.16, 0.15 * Math.PI, 0.85 * Math.PI);
  else if (mood === 'hurt' || mood === 'defeated') ctx.arc(0, r * 0.22 + bob, r * 0.13, 1.15 * Math.PI, 1.85 * Math.PI);
  else { ctx.moveTo(-r * 0.11, r * 0.10 + bob); ctx.quadraticCurveTo(0, r * 0.15 + bob, r * 0.11, r * 0.08 + bob); }
  ctx.stroke();
  if (rival.blush) {
    ctx.fillStyle = 'rgba(255,110,140,0.55)';
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * r * 0.30, -r * 0.04 + bob, r * 0.09, r * 0.055, 0, 0, Math.PI * 2); ctx.fill(); }
  }
  // hats
  ctx.fillStyle = rival.outfit;
  if (rival.hat === 'cap') {
    ctx.beginPath(); ctx.ellipse(0, -r * 0.62 + bob, r * 0.44, r * 0.26, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillRect(-r * 0.44, -r * 0.66 + bob, r * 0.88, r * 0.07);
  } else if (rival.hat === 'tricorn') {
    ctx.beginPath();
    ctx.moveTo(-r * 0.62, -r * 0.52 + bob);
    ctx.quadraticCurveTo(0, -r * 1.05 + bob, r * 0.62, -r * 0.52 + bob);
    ctx.quadraticCurveTo(0, -r * 0.34 + bob, -r * 0.62, -r * 0.52 + bob);
    ctx.fill();
    drawSuitShape(ctx, 'spark', 0, -r * 0.62 + bob, r * 0.12, '#ffd94d');
  } else if (rival.hat === 'hood' || rival.hat === 'veil') {
    ctx.globalAlpha = rival.hat === 'veil' ? 0.55 : 1;
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.28 + bob, r * 0.58, r * 0.66, 0, Math.PI * 0.95, Math.PI * 2.05);
    ctx.lineTo(r * 0.58, r * 0.4); ctx.lineTo(r * 0.40, r * 0.4);
    ctx.ellipse(0, -r * 0.28 + bob, r * 0.40, r * 0.50, 0, Math.PI * 2.05, Math.PI * 0.95, true);
    ctx.lineTo(-r * 0.58, r * 0.4);
    ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
  } else if (rival.hat === 'crown') {
    ctx.fillStyle = '#e8a91c';
    ctx.beginPath();
    ctx.moveTo(-r * 0.38, -r * 0.62 + bob);
    for (let i = 0; i <= 4; i++) {
      ctx.lineTo(-r * 0.38 + i * r * 0.19, -r * (i % 2 ? 0.66 : 0.98) + bob);
    }
    ctx.lineTo(r * 0.38, -r * 0.62 + bob);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#96690a'; ctx.lineWidth = r * 0.03; ctx.stroke();
    drawSuitShape(ctx, 'flame', 0, -r * 0.72 + bob, r * 0.11, '#ff4d00');
  }
  ctx.restore();
}
// HUGE horizontal lantern life bar: glass tube, oil fill, flame on the front.
function drawLanternBar(ctx, x, y, w, h, frac, oil, color, t, surgeReady) {
  const f = clamp(frac, 0, 1);
  ctx.save();
  const glow = ctx.createRadialGradient(x + w / 2, y + h / 2, 8, x + w / 2, y + h / 2, w * 0.62);
  const ga = (surgeReady ? 0.7 : 0.38) * (0.35 + 0.65 * f);
  glow.addColorStop(0, `rgba(255,196,92,${ga})`); glow.addColorStop(1, 'rgba(255,196,92,0)');
  ctx.fillStyle = glow; ctx.fillRect(x - 40, y - 34, w + 80, h + 68);
  ctx.fillStyle = '#2a1060';
  rr(ctx, x - 12, y - 4, 20, h + 8, 7); ctx.fill();
  rr(ctx, x + w - 8, y - 4, 20, h + 8, 7); ctx.fill();
  ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 2.5;
  rr(ctx, x - 12, y - 4, 20, h + 8, 7); ctx.stroke();
  rr(ctx, x + w - 8, y - 4, 20, h + 8, 7); ctx.stroke();
  rr(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = 'rgba(255,243,214,0.55)'; ctx.fill();
  ctx.save();
  rr(ctx, x, y, w, h, h / 2); ctx.clip();
  const oilW = w * f;
  const og = ctx.createLinearGradient(x, 0, x + Math.max(1, oilW), 0);
  og.addColorStop(0, color); og.addColorStop(0.75, color); og.addColorStop(1, '#ffd94d');
  ctx.fillStyle = og;
  ctx.fillRect(x, y, oilW, h);
  ctx.fillStyle = '#ffe89a';
  ctx.beginPath();
  ctx.ellipse(x + oilW, y + h / 2, 7 + Math.sin(t * 4) * 1.8, h / 2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  if (oilW > 40) for (let i = 0; i < 8; i++) {
    const bx = x + 14 + ((t * 30 + i * 53) % Math.max(20, oilW - 24));
    const by = y + 7 + ((i * 29) % Math.max(8, h - 14));
    ctx.beginPath(); ctx.arc(bx, by, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  rr(ctx, x + 8, y + 4, w - 16, h * 0.30, h * 0.15); ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, h / 2);
  ctx.lineWidth = 3.5; ctx.strokeStyle = surgeReady ? '#fff3b0' : '#ffd94d'; ctx.stroke();
  ctx.strokeStyle = 'rgba(42,16,96,0.55)'; ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    const tx = x + w * i / 4;
    ctx.beginPath(); ctx.moveTo(tx, y + 3); ctx.lineTo(tx, y + 11); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(tx, y + h - 11); ctx.lineTo(tx, y + h - 3); ctx.stroke();
  }
  if (f > 0.03) {
    const fl = 1 + Math.sin(t * 9) * 0.10;
    drawSuitShape(ctx, 'flame', x + oilW, y + h / 2, h * 0.52 * fl, '#ff7a1f');
  }
  ctx.restore();
}
// One firework burst: radiating streaks + sparkle dots, gently pulsing.
function drawFirework(ctx, x, y, r, color, t, phase) {
  const pulse = 0.82 + 0.18 * Math.sin(t * 2.2 + phase);
  ctx.save();
  ctx.globalAlpha = 0.9;
  ctx.strokeStyle = color; ctx.lineCap = 'round';
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + phase;
    const inner = r * 0.34 * pulse, outer = r * pulse * (i % 2 ? 0.78 : 1);
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * inner, y + Math.sin(a) * inner);
    ctx.lineTo(x + Math.cos(a) * outer, y + Math.sin(a) * outer);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * outer, y + Math.sin(a) * outer, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
// Giant glowing paper lantern with ribs, caps, tassel and suit emblem.
function drawPaperLantern(ctx, x, y, rx, ry, color, dark, shape, t, phase) {
  const fl = 0.88 + 0.12 * Math.sin(t * 5 + phase);
  const glow = ctx.createRadialGradient(x, y, 6, x, y, rx * 2.6);
  glow.addColorStop(0, `rgba(255,200,100,${0.5 * fl})`); glow.addColorStop(1, 'rgba(255,200,100,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, rx * 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,77,0.75)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y - ry - 46); ctx.lineTo(x, y - ry - 6); ctx.stroke();
  const g = ctx.createRadialGradient(x - rx * 0.3, y - ry * 0.3, 6, x, y, ry * 1.15);
  g.addColorStop(0, '#fff3d6'); g.addColorStop(0.35, color); g.addColorStop(1, dark);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(90,20,60,0.45)'; ctx.lineWidth = 2.2;
  for (const k of [-0.72, -0.42, -0.14, 0.14, 0.42, 0.72]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(3, rx * Math.cos(k * 1.25)), ry, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#2a1060';
  rr(ctx, x - rx * 0.34, y - ry - 9, rx * 0.68, 13, 5); ctx.fill();
  rr(ctx, x - rx * 0.34, y + ry - 4, rx * 0.68, 13, 5); ctx.fill();
  ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(x, y + ry + 9); ctx.lineTo(x, y + ry + 34); ctx.stroke();
  ctx.fillStyle = '#e91e63';
  ctx.beginPath();
  ctx.moveTo(x - 7, y + ry + 34); ctx.lineTo(x + 7, y + ry + 34); ctx.lineTo(x, y + ry + 58);
  ctx.closePath(); ctx.fill();
  drawSuitShape(ctx, shape, x, y, rx * 0.42 * fl, 'rgba(255,248,225,0.95)');
}
// Catenary string of coloured festival bulbs between two points.
function drawStringLights(ctx, x0, x1, y0, sag, t, phase) {
  const cols = ['#ff4d00', '#ffab00', '#e91e63', '#00e5ff', '#00c853', '#b388ff'];
  ctx.strokeStyle = 'rgba(10,4,40,0.8)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2, y0 + sag * 2, x1, y0); ctx.stroke();
  const n = Math.max(6, Math.round((x1 - x0) / 52));
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const fx = x0 + u * (x1 - x0);
    const fy = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * (y0 + sag * 2) + u * u * y0;
    const col = cols[(i + phase) % cols.length];
    const tw = 0.75 + 0.25 * Math.sin(t * 4 + i * 1.7 + phase);
    const glow = ctx.createRadialGradient(fx, fy + 9, 1, fx, fy + 9, 17);
    glow.addColorStop(0, col); glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.55 * tw;
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(fx, fy + 9, 17, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(fx, fy + 9, 5.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath(); ctx.arc(fx - 1.6, fy + 7.2, 1.7, 0, Math.PI * 2); ctx.fill();
  }
}
// Full-frame festival night: indigo sky, fireworks, giant lanterns, string
// lights, confetti, and a round gold-trimmed stage the duel is played on.
function drawFestival(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#0d0633');
  sky.addColorStop(0.42, '#24106b');
  sky.addColorStop(0.72, '#4a1470');
  sky.addColorStop(1, '#6d1b5e');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  // stars
  for (let i = 0; i < 90; i++) {
    const sx = (i * 173 + 41) % W, sy = (i * 97 + 23) % 430;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.8 + i * 2.3));
    ctx.globalAlpha = tw;
    ctx.fillStyle = i % 5 === 0 ? '#ffe082' : '#ffffff';
    ctx.beginPath(); ctx.arc(sx, sy, i % 7 === 0 ? 2.4 : 1.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // crescent moon, top centre-right behind the string lights
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath(); ctx.arc(1032, 92, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#180a4d';
  ctx.beginPath(); ctx.arc(1046, 82, 26, 0, Math.PI * 2); ctx.fill();
  // fireworks in the corners
  drawFirework(ctx, 118, 128, 74, '#ff5ca8', t, 0);
  drawFirework(ctx, 1172, 150, 84, '#00e5ff', t, 2.1);
  drawFirework(ctx, 640, 84, 52, '#ffd94d', t, 4.0);
  drawFirework(ctx, 330, 70, 40, '#8ff0ae', t, 1.2);
  drawFirework(ctx, 950, 66, 42, '#b388ff', t, 3.3);
  // distant festival rooftops / stall silhouettes along the horizon
  ctx.fillStyle = 'rgba(16,6,48,0.85)';
  for (const [hx, hw, hh] of [[-20, 210, 120], [150, 150, 84], [980, 150, 92], [1100, 210, 128]]) {
    ctx.fillRect(hx, 470 - hh, hw, hh + 250);
    ctx.beginPath();
    ctx.moveTo(hx - 12, 470 - hh); ctx.lineTo(hx + hw / 2, 470 - hh - 52); ctx.lineTo(hx + hw + 12, 470 - hh);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,190,90,0.95)';
  for (let i = 0; i < 22; i++) {
    const wx = (i * 211 + 60) % W;
    if (wx > 300 && wx < 980) continue;
    ctx.fillRect(wx, 400 + ((i * 53) % 90), 13, 17);
  }
  // round festival stage: radial magenta/violet stripes, gold rings
  const stageY = 700;
  ctx.save();
  ctx.beginPath(); ctx.ellipse(640, stageY, 760, 430, 0, 0, Math.PI * 2); ctx.clip();
  for (let i = 0; i < 24; i++) {
    ctx.fillStyle = i % 2 ? '#5e1668' : '#7b1a5e';
    ctx.beginPath();
    ctx.moveTo(640, stageY);
    ctx.arc(640, stageY, 820, (i / 24) * Math.PI * 2, ((i + 1) / 24) * Math.PI * 2);
    ctx.closePath(); ctx.fill();
  }
  const stageGlow = ctx.createRadialGradient(640, 400, 60, 640, 520, 720);
  stageGlow.addColorStop(0, 'rgba(255,205,110,0.42)');
  stageGlow.addColorStop(0.55, 'rgba(255,120,170,0.16)');
  stageGlow.addColorStop(1, 'rgba(20,4,60,0.30)');
  ctx.fillStyle = stageGlow; ctx.fillRect(0, 240, W, H - 240);
  ctx.restore();
  ctx.lineWidth = 7; ctx.strokeStyle = '#ffd94d';
  ctx.beginPath(); ctx.ellipse(640, stageY, 760, 430, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,243,176,0.75)';
  ctx.beginPath(); ctx.ellipse(640, stageY, 716, 402, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(255,217,77,0.4)';
  ctx.beginPath(); ctx.ellipse(640, stageY, 560, 312, 0, 0, Math.PI * 2); ctx.stroke();
  // giant paper lanterns flanking the stage
  drawPaperLantern(ctx, 72, 330, 56, 76, '#ff8c42', '#c33d00', 'flame', t, 0);
  drawPaperLantern(ctx, 1208, 330, 56, 76, '#ff5ca8', '#ad1457', 'spark', t, 2.4);
  drawPaperLantern(ctx, 128, 512, 38, 52, '#00bcd4', '#006064', 'wave', t, 4.1);
  drawPaperLantern(ctx, 1152, 512, 38, 52, '#66bb6a', '#1b5e20', 'leaf', t, 1.3);
  // string lights swagged across the top and mid-frame
  drawStringLights(ctx, -20, 430, 44, 34, t, 0);
  drawStringLights(ctx, 850, 1300, 44, 34, t, 3);
  drawStringLights(ctx, -20, 330, 196, 26, t, 2);
  drawStringLights(ctx, 950, 1300, 196, 26, t, 5);
  // drifting confetti over the whole festival
  const confCols = ['#ffd94d', '#ff5ca8', '#00e5ff', '#8ff0ae', '#ff8c42', '#b388ff'];
  for (let i = 0; i < 46; i++) {
    const cx = (i * 173 + Math.sin(t * 0.9 + i * 1.7) * 26 + W) % W;
    const cy = (i * 89 + t * 34) % (H + 30) - 15;
    ctx.save();
    ctx.translate(cx, cy); ctx.rotate(t * 2 + i * 1.3);
    ctx.globalAlpha = 0.75;
    ctx.fillStyle = confCols[i % confCols.length];
    ctx.fillRect(-5, -2.4, 10, 4.8);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}
