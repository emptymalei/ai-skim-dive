// A tiny perceptron that tells cards marked on the left from cards marked on the right.
// A card is a grid of COLS x ROWS cells with one 2 x 2 mark. Each cell has one adjustable number (a weight).
// Add up the numbers under the mark: above zero it says "right", otherwise "left".
// A person labels the card. When the answer differs from the label, and only then, the numbers under the mark move one step towards the label.
export const COLS = 6, ROWS = 4;
export const STEP = 3;

// every possible card: the mark sits fully in the left half or fully in the right half
export const CARDS = [];
for (let row = 0; row < ROWS - 1; row++) for (const col of [0, 1, 3, 4]) {
  const at = row * COLS + col;
  CARDS.push({ cells: [at, at + 1, at + COLS, at + COLS + 1], side: col < 3 ? 'left' : 'right' });
}

export const newWeights = (rand = Math.random) => Array.from({ length: COLS * ROWS }, () => Math.floor(rand() * 7) - 3);   // whole numbers from -3 to 3
export const total = (w, card) => card.cells.reduce((sum, i) => sum + w[i], 0);
export const guess = (w, card) => total(w, card) > 0 ? 'right' : 'left';
export const score = w => CARDS.filter(c => guess(w, c) === c.side).length;
export function learn(w, card, label = card.side) {
  if (guess(w, card) === label) return w;
  const d = label === 'right' ? STEP : -STEP;
  return w.map((v, i) => card.cells.includes(i) ? v + d : v);
}
