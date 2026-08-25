// src/core/ScoreCalculator.js
// Pure scoring/accuracy math, isolated from the engine/DOM so the exact
// formulas from spec sections 17-22 can be unit-tested directly.
//
//   Correct catch:            + level.correctReward
//   Wrong catch (circle/tri): -1
//   Missed correct target:    -1
//   Avoided incorrect shape:  no penalty, NOT counted in accuracy at all
//
//   Accuracy = correctCatches / (correctCatches + wrongCatches + missedCorrect) * 100

export function computeScore(correctCatches, wrongCatches, missedCorrect, correctReward) {
  return correctCatches * correctReward - wrongCatches - missedCorrect;
}

export function computeAccuracy(correctCatches, wrongCatches, missedCorrect) {
  const total = correctCatches + wrongCatches + missedCorrect;
  if (total === 0) return 100;
  return (correctCatches / total) * 100;
}

// Spec section 19 shows accuracy displayed with up to one decimal place
// (100%, 95.5%, 82.3%, 70%) — no decimal shown when the value is a whole
// number, one decimal otherwise.
export function formatAccuracy(accuracy) {
  const rounded = Math.round(accuracy * 10) / 10;
  return Number.isInteger(rounded) ? `${rounded}%` : `${rounded.toFixed(1)}%`;
}
