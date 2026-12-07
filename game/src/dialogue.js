// Dialogue lines: the words Nara and Mochi say, kept apart from the rules so the
// story can be re-read without touching the puzzle logic. Each entry is one beat
// of the story; the world picks which one fits the moment.

export const OPENING_LINES = {
  nara: 'The lamp went dark an hour ago, and the storm is coming in from the bay.',
  mochi: 'Mrrp.',
};

export const HINT_LINES = {
  needKey: 'The drawer rattles when the wind shakes the cottage. Something brass is in there.',
  needChest: 'That key opens the sea chest by the door. Whatever the old keeper left is in there.',
  needOil: 'The lantern is empty and cold. It needs lamp oil first — check the sea chest.',
  needSpark: 'The lantern is full of oil. Now it only needs a spark — strike the flint.',
  won: 'Look at that beam! Teluk Senja is safe tonight.',
};

export const CAT_LINES = {
  first: 'Mrrp! Something rattles in the desk drawer. Cats hear everything.',
  keyFound: 'Mrrp! You found the key. Now the sea chest, human.',
  chestOpen: 'Mrrp. Oil for the lamp, flint for the spark. Even a cat can see the order.',
  oilPoured: 'Mrrp! Spark, spark! The flint in your pocket remembers the fire.',
  won: 'Purrrr. The light is back, and the mice are scared of it too.',
};

export const KEEPER_LINES = {
  first: 'The lighthouse lamp is dark. Find the key — I heard it rattle in the desk drawer.',
  second: 'The drawer, Nara. The drawer. Even Mochi knows. Ask the cat if you doubt me.',
  chest: 'That key opens the sea chest by the door. Whatever the old keeper left is in there.',
  oil: 'Oil and flint, both from the old chest. Pour the oil into the lantern first.',
  spark: 'The lantern is full of oil. Now it only needs a spark — strike the flint.',
  won: 'Look at that beam! Teluk Senja is safe tonight. Thank you.',
};

export const WINDOW_LINES = {
  first: 'The lighthouse stands dark across the bay. No ship can find the harbour without it.',
  later: 'The clouds are piling up over the water. We have perhaps an hour before the storm.',
  won: 'There — the beam sweeps the bay again. The fishing boats will find their way home.',
};

export const BOOK_LINES = {
  first: 'The old keeper\'s logbook: "Oil first, then the spark. The lamp drinks before it burns."',
  later: 'The logbook again: "Oil first, then the spark. Never the spark first."',
};

/** Split a long dialogue line into short lines that fit the dialogue box. */
export function wrapDialogueLine(line, maxChars) {
  const words = line.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    if ((current + ' ' + word).trim().length > maxChars && current !== '') {
      lines.push(current);
      current = word;
    } else {
      current = (current + ' ' + word).trim();
    }
  }
  if (current !== '') lines.push(current);
  return lines;
}
