// All painting: full-bleed tavern, suit shapes, banded cards, portraits, lanterns.
// v3: rival centre-top, giant arena + hand cards, thin edge strips, corner badges.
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
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = s * 0.12; ctx.lineCap = 'round';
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
// Face-up card centred x,y. v2: suit-colour header band, giant numeral, big shape.
function drawCardFace(ctx, card, x, y, w, h, opts = {}) {
  ctx.save(); ctx.translate(x, y);
  if (opts.rot) ctx.rotate(opts.rot);
  ctx.shadowColor = 'rgba(40,15,0,0.55)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 7;
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, '#fffdf4'); grad.addColorStop(1, '#ffe9c4');
  rr(ctx, -w / 2, -h / 2, w, h, 14); ctx.fillStyle = grad; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  if (card.kind === 'suit') {
    const s = SUIT_BY_ID[card.suit];
    // header band in suit colour with white numeral + shape
    ctx.save();
    rr(ctx, -w / 2, -h / 2, w, h, 14); ctx.clip();
    const band = ctx.createLinearGradient(0, -h / 2, 0, -h / 2 + h * 0.30);
    band.addColorStop(0, s.color); band.addColorStop(1, s.dark);
    ctx.fillStyle = band; ctx.fillRect(-w / 2, -h / 2, w, h * 0.30);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(-w / 2, -h / 2 + h * 0.30, w, 3);
    ctx.restore();
    textShadow(ctx, String(card.value), -w * 0.28, -h * 0.35, w * 0.40, '#ffffff');
    drawSuitShape(ctx, s.shape, w * 0.27, -h * 0.35, w * 0.17, '#ffffff');
    // giant centre shape over a soft suit-tinted disc
    ctx.beginPath(); ctx.arc(0, h * 0.10, w * 0.40, 0, Math.PI * 2);
    ctx.fillStyle = s.light; ctx.globalAlpha = 0.55; ctx.fill(); ctx.globalAlpha = 1;
    drawSuitShape(ctx, s.shape, 0, h * 0.10, w * 0.34, s.color);
    textShadow(ctx, String(card.value), w * 0.30, h * 0.36, w * 0.34, s.dark);
    text(ctx, s.name.toUpperCase(), -w * 0.24, h * 0.42, w * 0.145, s.dark);
    ctx.lineWidth = opts.trump ? 7 : 4;
    ctx.strokeStyle = opts.trump ? '#ffd94d' : s.dark;
    rr(ctx, -w / 2 + 2, -h / 2 + 2, w - 4, h - 4, 12); ctx.stroke();
    if (opts.trump) {
      rr(ctx, -w * 0.34, -h / 2 - 13, w * 0.68, 26, 13);
      ctx.fillStyle = '#ffd94d'; ctx.fill();
      ctx.lineWidth = 2.5; ctx.strokeStyle = '#96690a'; ctx.stroke();
      text(ctx, '★ TRUMP', 0, -h / 2, w * 0.15, '#6b4a00');
    }
  } else {
    const p = POWER_BY_ID[card.power];
    const g2 = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
    g2.addColorStop(0, p.color); g2.addColorStop(1, '#33104a');
    rr(ctx, -w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 12); ctx.fillStyle = g2; ctx.fill();
    // sparkle field
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 10; i++) {
      const sx = ((i * 37) % 90 - 45) / 100 * w, sy = ((i * 53) % 90 - 45) / 100 * h;
      ctx.beginPath(); ctx.arc(sx, sy, 2.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.lineWidth = 4.5; ctx.strokeStyle = '#ffd94d';
    rr(ctx, -w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 12); ctx.stroke();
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
    rr(ctx, -w / 2 - 4, -h / 2 - 4, w + 8, h + 8, 16); ctx.stroke();
  }
  if (opts.dim) { rr(ctx, -w / 2, -h / 2, w, h, 14); ctx.fillStyle = 'rgba(60,30,5,0.38)'; ctx.fill(); }
  ctx.restore();
}
function drawCardBack(ctx, x, y, w, h, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.shadowColor = 'rgba(40,15,0,0.55)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 6;
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  g.addColorStop(0, '#c93a22'); g.addColorStop(1, '#7c1d0e');
  rr(ctx, -w / 2, -h / 2, w, h, 14); ctx.fillStyle = g; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.lineWidth = 3.5; ctx.strokeStyle = '#ffd94d';
  rr(ctx, -w / 2 + 7, -h / 2 + 7, w - 14, h - 14, 10); ctx.stroke();
  ctx.lineWidth = 1.8; ctx.strokeStyle = 'rgba(255,217,77,0.55)';
  rr(ctx, -w / 2 + 13, -h / 2 + 13, w - 26, h - 26, 8); ctx.stroke();
  const glow = ctx.createRadialGradient(0, -h * 0.06, 2, 0, -h * 0.06, w * 0.55);
  glow.addColorStop(0, 'rgba(255,190,80,0.85)'); glow.addColorStop(1, 'rgba(255,190,80,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, -h * 0.06, w * 0.55, 0, Math.PI * 2); ctx.fill();
  drawSuitShape(ctx, 'flame', 0, -h * 0.06, w * 0.32, '#ffb347');
  text(ctx, 'EMBERFALL', 0, h * 0.36, w * 0.14, '#ffe3b3');
  ctx.restore();
}
// Rival portrait bust centred x,y radius r, sunburst backdrop in favoured suit.
// mood: 'idle'|'happy'|'hurt'|'defeated'
function drawPortrait(ctx, rival, x, y, r, mood = 'idle', t = 0) {
  ctx.save(); ctx.translate(x, y);
  const suit = SUIT_BY_ID[rival.suit];
  ctx.beginPath(); ctx.arc(0, 0, r + 7, 0, Math.PI * 2);
  ctx.fillStyle = suit.dark; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = '#ffd94d'; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.clip();
  // sunburst rays
  const bg = ctx.createLinearGradient(0, -r, 0, r);
  bg.addColorStop(0, suit.light); bg.addColorStop(1, suit.color);
  ctx.fillStyle = bg; ctx.fillRect(-r, -r, r * 2, r * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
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
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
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
  // eyes
  const eyeY = -r * 0.26 + bob, eyeDX = r * 0.17;
  if (mood === 'defeated') {
    ctx.strokeStyle = '#222'; ctx.lineWidth = r * 0.045; ctx.lineCap = 'round';
    for (const sx of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(sx * eyeDX - r * 0.07, eyeY - r * 0.07); ctx.lineTo(sx * eyeDX + r * 0.07, eyeY + r * 0.07);
      ctx.moveTo(sx * eyeDX + r * 0.07, eyeY - r * 0.07); ctx.lineTo(sx * eyeDX - r * 0.07, eyeY + r * 0.07);
      ctx.stroke();
    }
  } else {
    for (const sx of [-1, 1]) {
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.ellipse(sx * eyeDX, eyeY, r * 0.09, r * 0.11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#241a12';
      ctx.beginPath(); ctx.arc(sx * eyeDX, eyeY + r * 0.01, r * 0.048, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(sx * eyeDX + r * 0.02, eyeY - r * 0.03, r * 0.017, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = rival.hair; ctx.lineWidth = r * 0.052; ctx.lineCap = 'round';
    for (const sx of [-1, 1]) {
      ctx.beginPath();
      const tilt = mood === 'hurt' ? sx * r * 0.05 : -sx * r * 0.02;
      ctx.moveTo(sx * eyeDX - r * 0.10, eyeY - r * 0.17 + tilt);
      ctx.lineTo(sx * eyeDX + r * 0.10, eyeY - r * 0.17 - tilt);
      ctx.stroke();
    }
  }
  if (rival.glasses) {
    ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = r * 0.035;
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * eyeDX, eyeY, r * 0.14, 0, Math.PI * 2); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-eyeDX + r * 0.14, eyeY); ctx.lineTo(eyeDX - r * 0.14, eyeY); ctx.stroke();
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
    ctx.fillStyle = 'rgba(255,110,100,0.5)';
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
    drawSuitShape(ctx, 'flame', 0, -r * 0.72 + bob, r * 0.11, '#ff5a1f');
  }
  ctx.restore();
}
// HUGE horizontal lantern life bar: glass tube, oil fill, flame, giant number.
// Drawn inside a plate; (x,y) is the bar's top-left, w/h its size.
function drawLanternBar(ctx, x, y, w, h, frac, oil, color, t, surgeReady) {
  const f = clamp(frac, 0, 1);
  ctx.save();
  // warm glow behind the tube, brighter when surge is armed
  const glow = ctx.createRadialGradient(x + w / 2, y + h / 2, 8, x + w / 2, y + h / 2, w * 0.62);
  const ga = (surgeReady ? 0.65 : 0.34) * (0.35 + 0.65 * f);
  glow.addColorStop(0, `rgba(255,196,92,${ga})`); glow.addColorStop(1, 'rgba(255,196,92,0)');
  ctx.fillStyle = glow; ctx.fillRect(x - 40, y - 34, w + 80, h + 68);
  // end caps
  ctx.fillStyle = '#5a3410';
  rr(ctx, x - 12, y - 4, 20, h + 8, 7); ctx.fill();
  rr(ctx, x + w - 8, y - 4, 20, h + 8, 7); ctx.fill();
  ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 2.5;
  rr(ctx, x - 12, y - 4, 20, h + 8, 7); ctx.stroke();
  rr(ctx, x + w - 8, y - 4, 20, h + 8, 7); ctx.stroke();
  // glass
  rr(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = 'rgba(255,243,214,0.62)'; ctx.fill();
  // oil fill from the left with a wavy leading edge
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
  // bubbles drifting in the oil
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  if (oilW > 40) for (let i = 0; i < 8; i++) {
    const bx = x + 14 + ((t * 30 + i * 53) % Math.max(20, oilW - 24));
    const by = y + 7 + ((i * 29) % Math.max(8, h - 14));
    ctx.beginPath(); ctx.arc(bx, by, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  // glass shine
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  rr(ctx, x + 8, y + 4, w - 16, h * 0.30, h * 0.15); ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, h / 2);
  ctx.lineWidth = 3.5; ctx.strokeStyle = surgeReady ? '#fff3b0' : '#8a5a2b'; ctx.stroke();
  // tick marks at quarters
  ctx.strokeStyle = 'rgba(90,52,16,0.55)'; ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    const tx = x + w * i / 4;
    ctx.beginPath(); ctx.moveTo(tx, y + 3); ctx.lineTo(tx, y + 11); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(tx, y + h - 11); ctx.lineTo(tx, y + h - 3); ctx.stroke();
  }
  // flame riding the oil front
  if (f > 0.03) {
    const fl = 1 + Math.sin(t * 9) * 0.10;
    drawSuitShape(ctx, 'flame', x + oilW, y + h / 2, h * 0.52 * fl, '#ff7a1f');
  }
  ctx.restore();
}
// Full-bleed festival tavern: amber wall, windows, bunting, lanterns, giant felt.
function drawTavern(ctx, t) {
  const wall = ctx.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, '#b06e2c'); wall.addColorStop(0.45, '#c98a3c'); wall.addColorStop(1, '#7a4a1c');
  ctx.fillStyle = wall; ctx.fillRect(0, 0, W, H);
  // warm centre glow behind the rival
  const cg = ctx.createRadialGradient(640, 210, 40, 640, 210, 620);
  cg.addColorStop(0, 'rgba(255,228,160,0.60)'); cg.addColorStop(1, 'rgba(255,228,160,0)');
  ctx.fillStyle = cg; ctx.fillRect(0, 0, W, H);
  // wall planks
  ctx.strokeStyle = 'rgba(90,45,10,0.20)'; ctx.lineWidth = 2;
  for (let x = 0; x <= W; x += 92) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 470); ctx.stroke(); }
  // arched night windows, top corners
  for (const wx of [150, 1130]) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(wx - 74, 300); ctx.lineTo(wx - 74, 150);
    ctx.arc(wx, 150, 74, Math.PI, 0);
    ctx.lineTo(wx + 74, 300); ctx.closePath();
    const sky = ctx.createLinearGradient(0, 76, 0, 300);
    sky.addColorStop(0, '#1d2b5c'); sky.addColorStop(1, '#3a4a8c');
    ctx.fillStyle = sky; ctx.fill();
    ctx.clip();
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath(); ctx.arc(wx + 34, 128, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2c3a72';
    ctx.beginPath(); ctx.arc(wx + 44, 122, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 14; i++) {
      const sx = wx - 62 + ((i * 47) % 124), sy = 96 + ((i * 61) % 180);
      const tw = 0.5 + 0.5 * Math.sin(t * 3 + i * 2.2);
      ctx.globalAlpha = 0.35 + 0.65 * tw;
      ctx.beginPath(); ctx.arc(sx, sy, 2.1, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    ctx.lineWidth = 9; ctx.strokeStyle = '#6b3f14';
    ctx.beginPath();
    ctx.moveTo(wx - 74, 300); ctx.lineTo(wx - 74, 150);
    ctx.arc(wx, 150, 74, Math.PI, 0);
    ctx.lineTo(wx + 74, 300); ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(wx, 78); ctx.lineTo(wx, 300); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(wx - 74, 212); ctx.lineTo(wx + 74, 212); ctx.stroke();
  }
  // bunting swags in the top corners
  const flagCols = ['#ff5a1f', '#0f8fe0', '#22b84f', '#ffb400', '#c2189e'];
  for (const [x0, x1, y0, sag] of [[-10, 470, 58, 40], [810, 1290, 58, 40]]) {
    ctx.strokeStyle = 'rgba(70,38,8,0.7)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2, y0 + sag * 2, x1, y0); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const u = (i + 0.5) / 8;
      const fx = x0 + u * (x1 - x0);
      const fy = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * (y0 + sag * 2) + u * u * y0;
      ctx.fillStyle = flagCols[i % 5];
      ctx.beginPath();
      ctx.moveTo(fx - 16, fy); ctx.lineTo(fx + 16, fy); ctx.lineTo(fx, fy + 32);
      ctx.closePath(); ctx.fill();
    }
  }
  // hanging paper lanterns flanking the rival
  for (const [lx, ly, col, ph] of [[392, 118, '#ff8c42', 0], [888, 118, '#ffb400', 2.4]]) {
    ctx.strokeStyle = 'rgba(70,38,8,0.8)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(lx, 46); ctx.lineTo(lx, ly - 32); ctx.stroke();
    const fl = 0.85 + 0.15 * Math.sin(t * 6 + ph);
    const glow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 110);
    glow.addColorStop(0, `rgba(255,200,100,${0.55 * fl})`); glow.addColorStop(1, 'rgba(255,200,100,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(lx, ly, 110, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.ellipse(lx, ly, 31, 37, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(140,60,0,0.55)'; ctx.lineWidth = 2;
    for (const k of [-0.6, -0.3, 0, 0.3, 0.6]) {
      ctx.beginPath(); ctx.ellipse(lx, ly, Math.max(3, 31 * Math.cos(k * 1.4)), 37, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = '#7a4a1c';
    ctx.fillRect(lx - 12, ly - 41, 24, 8); ctx.fillRect(lx - 12, ly + 33, 24, 8);
    drawSuitShape(ctx, 'flame', lx, ly, 13 * fl, '#fff3d6');
  }
  // giant table: polished wood rim + bright teal felt filling the lower frame
  ctx.fillStyle = '#8a5a24';
  ctx.beginPath(); ctx.ellipse(W / 2, 782, 920, 502, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a86e2e';
  ctx.beginPath(); ctx.ellipse(W / 2, 776, 890, 486, 0, 0, Math.PI * 2); ctx.fill();
  const felt = ctx.createRadialGradient(W / 2, 420, 70, W / 2, 620, 780);
  felt.addColorStop(0, '#19ab80'); felt.addColorStop(0.6, '#0e7d63'); felt.addColorStop(1, '#085741');
  ctx.fillStyle = felt;
  ctx.beginPath(); ctx.ellipse(W / 2, 772, 856, 468, 0, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,217,77,0.45)';
  ctx.beginPath(); ctx.ellipse(W / 2, 772, 792, 430, 0, 0, Math.PI * 2); ctx.stroke();
  // big faint flame watermark at the table heart
  ctx.globalAlpha = 0.13;
  drawSuitShape(ctx, 'flame', 640, 430, 150, '#ffffff');
  ctx.globalAlpha = 1;
  // coin stacks + mugs on the felt, clear of the arena
  for (const [cx, cy, n] of [[318, 496, 4], [962, 496, 5]]) {
    for (let i = 0; i < n; i++) {
      ctx.fillStyle = i % 2 ? '#e8a91c' : '#ffd94d';
      ctx.beginPath(); ctx.ellipse(cx, cy - i * 5, 16, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(140,90,0,0.6)'; ctx.lineWidth = 1.4; ctx.stroke();
    }
  }
  for (const mx of [252, 988]) {
    ctx.fillStyle = '#b06a28'; rr(ctx, mx, 452, 40, 48, 7); ctx.fill();
    ctx.fillStyle = '#fff3d6'; ctx.beginPath(); ctx.ellipse(mx + 20, 454, 21, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b06a28'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(mx + (mx < 640 ? -5 : 45), 476, 13, 0, Math.PI * 2); ctx.stroke();
  }
}
