// Rival AI: readable, counterable, telegraphs intent. Skill scales with rival.
'use strict';
// Intent icon shown in the rival thought bubble before they play.
function rivalIntent(hand, trump, rival, rng) {
  const fav = hand.filter(c => c.kind === 'suit' && c.suit === rival.suit);
  const trumpCards = hand.filter(c => c.kind === 'suit' && c.suit === trump);
  const powers = hand.filter(c => c.kind === 'power');
  if (powers.length && rng() < 0.5) return { icon: '✦', label: 'scheming…' };
  if (trumpCards.length >= 2) return { icon: SUIT_BY_ID[trump].shape === 'flame' ? '🔥' : '◆', label: 'holds trump' };
  if (fav.length >= 3) return { icon: '♥', label: `loves ${SUIT_BY_ID[rival.suit].name}` };
  return { icon: '?', label: 'watching you' };
}
// Choose the rival's response card after seeing the player's card.
function rivalChoose(hand, playerCard, trump, rival, rng) {
  const skill = rival.skill;
  const scored = hand.map((c, i) => {
    const res = resolveTrick(playerCard, c, trump);
    let score = 0;
    if (res.winner === 'rival') score += 10 + res.damage;
    else if (res.winner === 'tie') score += 2;
    else score -= 6;
    // Prefer favoured suit, save power cards unless they swing the trick.
    if (c.kind === 'suit' && c.suit === rival.suit) score += 1.5;
    if (c.kind === 'power' && res.winner !== 'rival') score -= 4;
    if (c.kind === 'power' && c.power === 'shield') score += 1;
    // Don't waste huge cards on tiny plays (skilled rivals only).
    if (c.kind === 'suit' && c.value >= 9 && playerCard.kind === 'suit' && playerCard.value <= 3)
      score -= 5 * skill;
    score += (rng() - 0.5) * 14 * (1 - skill); // low skill = noisy
    return { i, score };
  });
  scored.sort((a, b) => b.score - a.score);
  // Occasional bluff: weak rivals sometimes dump a random card.
  if (rng() > skill + 0.25) return Math.floor(rng() * hand.length);
  return scored[0].i;
}
