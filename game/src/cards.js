// Deck construction and trick resolution rules.
'use strict';
// 52 cards: 4 suits x values 1..10 (40) + 12 power cards (6 types x 2).
function buildDeck(rng) {
  const deck = [];
  for (const s of SUITS) for (let v = 1; v <= 10; v++)
    deck.push({ kind: 'suit', suit: s.id, value: v });
  for (const p of POWERS) for (let i = 0; i < 2; i++)
    deck.push({ kind: 'power', power: p.id, value: 5 });
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
function cardLabel(c) {
  if (c.kind === 'power') return POWER_BY_ID[c.power].name;
  return `${c.value} of ${SUIT_BY_ID[c.suit].name}`;
}
// Effective strength of a card in a trick. Trump suit beats non-trump.
function strength(c, trump) {
  if (c.kind === 'power' && c.power === 'wild') return 100 + 10;
  if (c.kind === 'suit' && c.suit === trump) return 100 + c.value;
  return c.value;
}
// Resolve a trick. Returns { winner: 'player'|'rival'|'tie', damage, notes: [] }
function resolveTrick(pCard, rCard, trump) {
  const notes = [];
  const pPow = pCard.kind === 'power' ? pCard.power : null;
  const rPow = rCard.kind === 'power' ? rCard.power : null;
  if (pPow === 'peek') notes.push('PEEK!');
  if (rPow === 'peek') notes.push('RIVAL PEEKS!');
  const reversed = pPow === 'reverse' || rPow === 'reverse';
  if (reversed) notes.push('REVERSE!');
  let winner;
  const pSteal = pPow === 'steal', rSteal = rPow === 'steal';
  if (pSteal && !rSteal) { winner = 'player'; notes.push('STEAL!'); }
  else if (rSteal && !pSteal) { winner = 'rival'; notes.push('STOLEN!'); }
  else {
    const ps = strength(pCard, trump), rs = strength(rCard, trump);
    if (ps === rs) winner = 'tie';
    else if (reversed) winner = ps < rs ? 'player' : 'rival';
    else winner = ps > rs ? 'player' : 'rival';
  }
  let damage = 0;
  if (winner !== 'tie') {
    const winCard = winner === 'player' ? pCard : rCard;
    const loseCard = winner === 'player' ? rCard : pCard;
    const margin = Math.abs(strength(pCard, trump) % 100 - strength(rCard, trump) % 100);
    damage = 3 + margin;
    if ((winner === 'player' ? pPow : rPow) === 'double') { damage *= 2; notes.push('DOUBLE!'); }
    if ((winner === 'player' ? rPow : pPow) === 'shield') { damage = 0; notes.push('SHIELDED!'); }
    if (winCard.kind === 'suit' && winCard.suit === trump && loseCard.kind === 'suit' && loseCard.suit !== trump)
      notes.push('TRUMP!');
  }
  return { winner, damage, notes };
}
// Named combos from the player's recent played suit-cards.
function detectCombo(history) {
  const suitCards = history.filter(c => c.kind === 'suit');
  const n = suitCards.length;
  if (n >= 3) {
    const last3 = suitCards.slice(-3);
    if (last3.every(c => c.suit === last3[0].suit)) return { name: 'FLUSH!', bonus: 4 };
    const vals = last3.map(c => c.value).sort((a, b) => a - b);
    if (vals[1] === vals[0] + 1 && vals[2] === vals[1] + 1) return { name: 'RUN!', bonus: 4 };
  }
  if (n >= 2 && suitCards[n - 1].value === suitCards[n - 2].value) return { name: 'PAIR!', bonus: 3 };
  return null;
}
