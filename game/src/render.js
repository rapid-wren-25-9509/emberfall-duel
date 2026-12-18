// All painting: tavern table, suit shapes, cards, rival portraits, lanterns.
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
    ctx.fillStyle = 'rgba(255,240,200,0.9)';
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.25);
    ctx.bezierCurveTo(s * 0.34, s * 0.15, s * 0.3, s * 0.6, 0, s * 0.8);
    ctx.bezierCurveTo(-s * 0.3, s * 0.6, -s * 0.34, s * 0.15, 0, -s * 0.25);
    ctx.fill();
  } else if (shape === 'wave') {
    ctx.lineWidth = s * 0.34; ctx.lineCap = 'round';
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
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = s * 0.12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -s * 0.8); ctx.quadraticCurveTo(s * 0.12, 0, 0, s * 0.95); ctx.stroke();
    // thorn spikes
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
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath(); ctx.arc(0, 0, s * 0.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
// A face-up card centred at x,y. scaleW/H = pixel size. opts: glow, dim, trump
function drawCardFace(ctx, card, x, y, w, h, opts = {}) {
  ctx.save(); ctx.translate(x, y);
  if (opts.rot) ctx.rotate(opts.rot);
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, '#fff8ea'); grad.addColorStop(1, '#f3dfba');
  rr(ctx, -w / 2, -h / 2, w, h, 12); ctx.fillStyle = grad; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  if (card.kind === 'suit') {
    const s = SUIT_BY_ID[card.suit];
    ctx.lineWidth = opts.trump ? 6 : 3.5;
    ctx.strokeStyle = opts.trump ? '#ffd94d' : s.dark;
    rr(ctx, -w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 10); ctx.stroke();
    // corner value + mini suit
    text(ctx, String(card.value), -w / 2 + w * 0.17, -h / 2 + h * 0.13, w * 0.34, s.dark);
    drawSuitShape(ctx, s.shape, -w / 2 + w * 0.17, -h / 2 + h * 0.30, w * 0.11, s.color);
    text(ctx, String(card.value), w / 2 - w * 0.17, h / 2 - h * 0.13, w * 0.34, s.dark);
    // giant centre numeral + suit shape
    textShadow(ctx, String(card.value), 0, -h * 0.10, w * 0.72, s.color);
    drawSuitShape(ctx, s.shape, 0, h * 0.28, w * 0.26, s.color);
    text(ctx, s.name.toUpperCase(), 0, h * 0.44, w * 0.13, s.dark);
    if (opts.trump) text(ctx, '★ TRUMP', 0, -h * 0.43, w * 0.14, '#b8860b');
  } else {
    const p = POWER_BY_ID[card.power];
    const g2 = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
    g2.addColorStop(0, p.color); g2.addColorStop(1, '#2c1038');
    rr(ctx, -w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 10); ctx.fillStyle = g2; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#ffd94d';
    rr(ctx, -w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 10); ctx.stroke();
    text(ctx, 'POWER', 0, -h * 0.40, w * 0.15, '#ffe89a');
    textShadow(ctx, p.icon, 0, -h * 0.08, w * 0.55, '#ffffff');
    ctx.font = `bold ${w * 0.21}px ${FONT}`;
    const nameSize = Math.min(w * 0.21, w * 0.21 * (w * 0.9) / Math.max(1, ctx.measureText(p.name).width));
    textShadow(ctx, p.name, 0, h * 0.20, nameSize, '#ffd94d');
    // wrap rule text
    ctx.font = `bold ${w * 0.105}px ${FONT}`; ctx.fillStyle = '#fff3d6'; ctx.textAlign = 'center';
    const words = p.text.split(' '); let line = '', ly = h * 0.31;
    for (const word of words) {
      if ((line + ' ' + word).trim().length > 13) { ctx.fillText(line.trim(), 0, ly); ly += w * 0.13; line = word; }
      else line += ' ' + word;
    }
    if (line.trim()) ctx.fillText(line.trim(), 0, ly);
  }
  if (opts.glow) {
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,217,77,0.95)';
    rr(ctx, -w / 2 - 3, -h / 2 - 3, w + 6, h + 6, 14); ctx.stroke();
  }
  if (opts.dim) { rr(ctx, -w / 2, -h / 2, w, h, 12); ctx.fillStyle = 'rgba(20,10,5,0.45)'; ctx.fill(); }
  ctx.restore();
}
function drawCardBack(ctx, x, y, w, h, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 5;
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  g.addColorStop(0, '#7b241c'); g.addColorStop(1, '#4a120c');
  rr(ctx, -w / 2, -h / 2, w, h, 12); ctx.fillStyle = g; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.lineWidth = 3; ctx.strokeStyle = '#d9a441';
  rr(ctx, -w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 9); ctx.stroke();
  drawSuitShape(ctx, 'flame', 0, -h * 0.05, w * 0.30, '#ffb347');
  text(ctx, 'EMBERFALL', 0, h * 0.34, w * 0.13, '#ffd9a0');
  ctx.restore();
}
// Rival portrait bust centred x,y with radius r. mood: 'idle'|'happy'|'hurt'|'defeated'
function drawPortrait(ctx, rival, x, y, r, mood = 'idle', t = 0) {
  ctx.save(); ctx.translate(x, y);
  // halo ring in favoured suit colour
  const suit = SUIT_BY_ID[rival.suit];
  ctx.beginPath(); ctx.arc(0, 0, r + 6, 0, Math.PI * 2);
  ctx.fillStyle = suit.dark; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#ffd94d'; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.clip();
  const bg = ctx.createLinearGradient(0, -r, 0, r);
  bg.addColorStop(0, '#5d3418'); bg.addColorStop(1, '#2e1a0c');
  ctx.fillStyle = bg; ctx.fillRect(-r, -r, r * 2, r * 2);
  const bob = Math.sin(t * 2) * r * 0.02;
  // shoulders / outfit
  ctx.fillStyle = rival.outfit;
  ctx.beginPath();
  ctx.moveTo(-r, r); ctx.quadraticCurveTo(-r * 0.85, r * 0.35, -r * 0.38, r * 0.30);
  ctx.lineTo(r * 0.38, r * 0.30); ctx.quadraticCurveTo(r * 0.85, r * 0.35, r, r);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,217,77,0.85)';
  ctx.beginPath(); ctx.moveTo(-r * 0.16, r * 0.32); ctx.lineTo(0, r * 0.62); ctx.lineTo(r * 0.16, r * 0.32);
  ctx.closePath(); ctx.fill();
  // neck + head
  ctx.fillStyle = rival.skin;
  ctx.fillRect(-r * 0.13, r * 0.05 + bob, r * 0.26, r * 0.34);
  ctx.beginPath(); ctx.ellipse(0, -r * 0.22 + bob, r * 0.42, r * 0.50, 0, 0, Math.PI * 2); ctx.fill();
  // ears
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
  // beard
  if (rival.beard) {
    ctx.fillStyle = rival.hair;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.10 + bob, r * 0.36, r * 0.34, 0, 0, Math.PI);
    ctx.fill();
  }
  // eyes
  const eyeY = -r * 0.26 + bob, eyeDX = r * 0.17;
  ctx.fillStyle = '#fff';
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
      ctx.beginPath(); ctx.ellipse(sx * eyeDX, eyeY, r * 0.085, r * 0.105, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#241a12';
      ctx.beginPath(); ctx.arc(sx * eyeDX, eyeY + r * 0.01, r * 0.045, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(sx * eyeDX + r * 0.02, eyeY - r * 0.03, r * 0.016, 0, Math.PI * 2); ctx.fill();
    }
    // brows
    ctx.strokeStyle = rival.hair; ctx.lineWidth = r * 0.05; ctx.lineCap = 'round';
    for (const sx of [-1, 1]) {
      ctx.beginPath();
      const tilt = mood === 'hurt' ? sx * r * 0.05 : -sx * r * 0.02;
      ctx.moveTo(sx * eyeDX - r * 0.10, eyeY - r * 0.17 + tilt);
      ctx.lineTo(sx * eyeDX + r * 0.10, eyeY - r * 0.17 - tilt);
      ctx.stroke();
    }
  }
  if (rival.glasses) {
    ctx.strokeStyle = '#d9a441'; ctx.lineWidth = r * 0.035;
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * eyeDX, eyeY, r * 0.14, 0, Math.PI * 2); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-eyeDX + r * 0.14, eyeY); ctx.lineTo(eyeDX - r * 0.14, eyeY); ctx.stroke();
  }
  // nose + mouth
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = r * 0.035; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -r * 0.16 + bob); ctx.lineTo(r * 0.04, -r * 0.02 + bob); ctx.stroke();
  ctx.strokeStyle = '#7a3b2e'; ctx.lineWidth = r * 0.05;
  ctx.beginPath();
  if (mood === 'happy') ctx.arc(0, r * 0.02 + bob, r * 0.16, 0.15 * Math.PI, 0.85 * Math.PI);
  else if (mood === 'hurt' || mood === 'defeated') ctx.arc(0, r * 0.22 + bob, r * 0.13, 1.15 * Math.PI, 1.85 * Math.PI);
  else { ctx.moveTo(-r * 0.11, r * 0.10 + bob); ctx.quadraticCurveTo(0, r * 0.15 + bob, r * 0.11, r * 0.08 + bob); }
  ctx.stroke();
  if (rival.blush) {
    ctx.fillStyle = 'rgba(255,120,110,0.45)';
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
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.moveTo(-r * 0.38, -r * 0.62 + bob);
    for (let i = 0; i <= 4; i++) {
      ctx.lineTo(-r * 0.38 + i * r * 0.19, -r * (i % 2 ? 0.66 : 0.95) + bob);
    }
    ctx.lineTo(r * 0.38, -r * 0.62 + bob);
    ctx.closePath(); ctx.fill();
    drawSuitShape(ctx, 'flame', 0, -r * 0.70 + bob, r * 0.10, '#e64a1e');
  }
  ctx.restore();
}
// Lantern life bar: hanging lantern + oil gauge.
function drawLanternBar(ctx, x, y, w, frac, label, color) {
  ctx.save();
  text(ctx, label, x, y - 16, 15, '#ffe3b3', 'left');
  rr(ctx, x, y - 8, w, 18, 9);
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = '#d9a441'; ctx.stroke();
  const fw = Math.max(0, (w - 4) * clamp(frac, 0, 1));
  if (fw > 2) {
    const g = ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, color); g.addColorStop(1, '#ffd94d');
    rr(ctx, x + 2, y - 6, fw, 14, 7); ctx.fillStyle = g; ctx.fill();
  }
  // little lantern at the end
  const lx = x + w + 20, ly = y + 1;
  const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 34);
  glow.addColorStop(0, `rgba(255,190,80,${0.75 * clamp(frac, 0, 1) + 0.1})`);
  glow.addColorStop(1, 'rgba(255,190,80,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(lx, ly, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2410'; rr(ctx, lx - 10, ly - 14, 20, 28, 6); ctx.fill();
  ctx.fillStyle = frac > 0.02 ? '#ffca6a' : '#5a4632';
  rr(ctx, lx - 7, ly - 10, 14, 20, 4); ctx.fill();
  drawSuitShape(ctx, 'flame', lx, ly, 7, '#e64a1e');
  ctx.restore();
}
// Warm tavern backdrop: wall, window night sky, beams, crowd silhouettes, table felt.
function drawTavern(ctx, t) {
  const wall = ctx.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, '#4a2a14'); wall.addColorStop(0.55, '#5d3418'); wall.addColorStop(1, '#33200f');
  ctx.fillStyle = wall; ctx.fillRect(0, 0, W, H);
  // wall planks
  ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 2;
  for (let x = 0; x <= W; x += 86) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 470); ctx.stroke(); }
  // window with night sky (left)
  ctx.save();
  rr(ctx, 26, 66, 168, 210, 14); ctx.clip();
  const sky = ctx.createLinearGradient(0, 66, 0, 276);
  sky.addColorStop(0, '#12244d'); sky.addColorStop(1, '#2c4a7c');
  ctx.fillStyle = sky; ctx.fillRect(26, 66, 168, 210);
  ctx.fillStyle = '#f7e8b0'; ctx.beginPath(); ctx.arc(150, 112, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#12244d'; ctx.beginPath(); ctx.arc(140, 104, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 26; i++) {
    const sx = 34 + ((i * 53) % 152), sy = 76 + ((i * 37) % 180);
    ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2 + i);
    ctx.fillRect(sx, sy, 2.4, 2.4);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  ctx.lineWidth = 8; ctx.strokeStyle = '#2e1a0c';
  rr(ctx, 26, 66, 168, 210, 14); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(110, 66); ctx.lineTo(110, 276); ctx.moveTo(26, 171); ctx.lineTo(194, 171); ctx.stroke();
  // shelves with bottles (right)
  for (const sy of [120, 205]) {
    ctx.fillStyle = '#2e1a0c'; ctx.fillRect(1078, sy + 44, 182, 10);
    const cols = ['#2e9e4f', '#b9770e', '#7d3c98', '#1478c8', '#c0392b', '#117a65'];
    for (let i = 0; i < 6; i++) {
      const bx = 1092 + i * 29, bh = 34 + ((i * 13 + sy) % 14);
      ctx.fillStyle = cols[(i + (sy > 150 ? 3 : 0)) % 6];
      rr(ctx, bx, sy + 44 - bh, 18, bh, 5); ctx.fill();
      ctx.fillRect(bx + 6, sy + 44 - bh - 9, 6, 10);
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(bx + 3, sy + 44 - bh + 4, 4, bh - 10);
    }
  }
  // hanging lanterns with flicker
  for (const [lx, ly, ph] of [[330, 58, 0], [640, 42, 2], [950, 58, 4]]) {
    ctx.strokeStyle = '#1c1006'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, ly - 22); ctx.stroke();
    const fl = 0.82 + 0.18 * Math.sin(t * 7 + ph) * Math.sin(t * 3.1 + ph);
    const glow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 120);
    glow.addColorStop(0, `rgba(255,196,92,${0.55 * fl})`); glow.addColorStop(1, 'rgba(255,196,92,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(lx, ly, 120, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2e1a0c'; rr(ctx, lx - 17, ly - 24, 34, 48, 9); ctx.fill();
    ctx.fillStyle = '#ffca6a'; rr(ctx, lx - 12, ly - 18, 24, 36, 6); ctx.fill();
    drawSuitShape(ctx, 'flame', lx, ly, 11 * fl, '#e64a1e');
  }
  // crowd silhouettes along the back
  ctx.fillStyle = 'rgba(24,12,5,0.75)';
  for (let i = 0; i < 9; i++) {
    const cx = 250 + i * 98 + Math.sin(t * 1.3 + i * 1.7) * 3;
    if (cx > 500 && cx < 790) continue; // keep arena sightline clear-ish
    ctx.beginPath(); ctx.arc(cx, 438, 21, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx, 486, 34, 30, 0, Math.PI, Math.PI * 2); ctx.fill();
  }
  // table: wood rim + green felt
  ctx.fillStyle = '#4a2a12';
  ctx.beginPath(); ctx.ellipse(W / 2, 800, 760, 360, 0, 0, Math.PI * 2); ctx.fill();
  const felt = ctx.createRadialGradient(W / 2, 560, 80, W / 2, 620, 700);
  felt.addColorStop(0, '#1e6b46'); felt.addColorStop(1, '#0f4028');
  ctx.fillStyle = felt;
  ctx.beginPath(); ctx.ellipse(W / 2, 792, 716, 332, 0, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,217,77,0.35)';
  ctx.beginPath(); ctx.ellipse(W / 2, 792, 660, 300, 0, 0, Math.PI * 2); ctx.stroke();
  // coins + mug props on felt edges
  for (const [cx, cy] of [[300, 520], [322, 534], [968, 528], [946, 542], [640, 500]]) {
    ctx.fillStyle = '#d9a441'; ctx.beginPath(); ctx.ellipse(cx, cy, 13, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.ellipse(cx, cy - 2, 11, 5, 0, 0, Math.PI * 2); ctx.fill();
  }
  for (const mx of [238, 1018]) {
    ctx.fillStyle = '#8a5a2b'; rr(ctx, mx, 486, 34, 42, 6); ctx.fill();
    ctx.fillStyle = '#f7e8c8'; ctx.beginPath(); ctx.ellipse(mx + 17, 488, 18, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(mx + (mx < 640 ? -4 : 38), 506, 12, 0, Math.PI * 2); ctx.stroke();
  }
}
