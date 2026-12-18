// The 8 rival lantern keepers: portrait look, favoured suit, personality, skill.
'use strict';
// look: skin, hair colour/style, outfit colour, hat style, facial hair, accessory
const RIVALS = [
  { name: 'Pippa Emberwick', title: 'The Candle Girl', suit: 'ember', skill: 0.25, oil: 30,
    quote: 'Mind the flame, love!', skin: '#f2c49b', hair: '#b03a12', hairStyle: 'bun',
    outfit: '#c0392b', hat: 'none', beard: false, glasses: false, blush: true },
  { name: 'Old Marrow', title: 'Tidepool Gambler', suit: 'tide', skill: 0.35, oil: 34,
    quote: 'The tide always collects.', skin: '#d9a066', hair: '#e8e4da', hairStyle: 'bald',
    outfit: '#1a5276', hat: 'cap', beard: true, glasses: false, blush: false },
  { name: 'Sister Bramble', title: 'Thorn Abbess', suit: 'thorn', skill: 0.45, oil: 36,
    quote: 'Every rose keeps a thorn.', skin: '#8d5524', hair: '#1c1c1c', hairStyle: 'long',
    outfit: '#145c2a', hat: 'hood', beard: false, glasses: false, blush: false },
  { name: 'Captain Vex', title: 'Star Chart Pirate', suit: 'star', skill: 0.55, oil: 38,
    quote: 'I sail by your mistakes.', skin: '#e8b88a', hair: '#2c2c34', hairStyle: 'spiky',
    outfit: '#6c3483', hat: 'tricorn', beard: true, glasses: false, blush: false },
  { name: 'Madame Lumen', title: 'The Glass Oracle', suit: 'star', skill: 0.65, oil: 40,
    quote: 'I have seen your hand, dear.', skin: '#f7d7b5', hair: '#7d3c98', hairStyle: 'long',
    outfit: '#4a235a', hat: 'veil', beard: false, glasses: true, blush: true },
  { name: 'Bram Thornfist', title: 'Briar Brawler', suit: 'thorn', skill: 0.72, oil: 44,
    quote: 'Cards down. Fists up.', skin: '#c68642', hair: '#3b2314', hairStyle: 'mohawk',
    outfit: '#7e5109', hat: 'none', beard: true, glasses: false, blush: false },
  { name: 'The Tide Widow', title: 'Keeper of Drowned Lights', suit: 'tide', skill: 0.82, oil: 46,
    quote: 'Your lantern will join mine.', skin: '#e6cdb4', hair: '#aeb6bf', hairStyle: 'bun',
    outfit: '#154360', hat: 'veil', beard: false, glasses: false, blush: false },
  { name: 'Lord Emberfall', title: 'The Lantern Lord', suit: 'ember', skill: 0.92, oil: 52,
    quote: 'Every flame here is mine.', skin: '#d9a066', hair: '#641e16', hairStyle: 'spiky',
    outfit: '#641e16', hat: 'crown', beard: true, glasses: false, blush: false },
];
