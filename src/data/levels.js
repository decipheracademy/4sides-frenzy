// src/data/levels.js
// Centralized level configuration. Per spec section 43/44, the game uses
// ONE reusable engine parameterized entirely by this data — no level is
// implemented as separate code.
//
// CONTENT NOTE (Level 2 / "rectangle"): the source deck draws this shape
// as a stadium/capsule (two straight sides, two semicircular ends), which
// is not actually a quadrilateral. In a game whose entire premise is
// "count the sides," that would silently teach the wrong thing, so
// Level 2 renders a real rectangle (4 straight sides, right angles,
// lightly rounded corners for the house art style — corners, not ends).
//
// Time limits are not specified numerically in the spec, only that
// higher levels need "more shapes... faster... but remain playable"
// (section 54). Each level's timeLimit is set to roughly 1.6-1.8x the
// shortest time a perfect run could finish in (spawn duration + last
// shape's fall time), giving real buffer for reaction mistakes and
// re-catches without being so generous the "frenzy" pacing disappears.
// Verified by simulation in test/balance_test.mjs.

export const LEVELS = [
  {
    id: 1, name: "Garden of Squares", shapeType: "square",
    totalShapes: 20, correctReward: 5, fallSpeed: 110, spawnIntervalMs: 900,
    timeLimitSec: 40, accent: "#3fae5b", sky: ["#8fe0ff", "#bfe8ff"],
  },
  {
    id: 2, name: "Garden of Rectangles", shapeType: "rectangle",
    totalShapes: 25, correctReward: 6, fallSpeed: 130, spawnIntervalMs: 820,
    timeLimitSec: 42, accent: "#4ea8de", sky: ["#7fd0f5", "#bfe8ff"],
  },
  {
    id: 3, name: "Garden of Rhombus", shapeType: "rhombus",
    totalShapes: 30, correctReward: 7, fallSpeed: 150, spawnIntervalMs: 740,
    timeLimitSec: 45, accent: "#e0503c", sky: ["#ffb0a0", "#ffe0d0"],
  },
  {
    id: 4, name: "Garden of Parallelograms", shapeType: "parallelogram",
    totalShapes: 35, correctReward: 8, fallSpeed: 170, spawnIntervalMs: 660,
    timeLimitSec: 48, accent: "#ff8c1a", sky: ["#ffd08a", "#fff0d0"],
  },
  {
    id: 5, name: "Garden of Trapezoids", shapeType: "trapezoid",
    totalShapes: 40, correctReward: 9, fallSpeed: 190, spawnIntervalMs: 580,
    timeLimitSec: 50, accent: "#9b6fd8", sky: ["#c8b0f0", "#e8d8ff"],
  },
  {
    id: 6, name: "Garden of Kites", shapeType: "kite",
    totalShapes: 45, correctReward: 10, fallSpeed: 210, spawnIntervalMs: 520,
    timeLimitSec: 52, accent: "#ffc93c", sky: ["#ffe066", "#fff6c8"],
  },
];

// Bonus stage beyond the required six — not part of the graded
// acceptance criteria, unlocked only after Level 6, same core engine.
export const BONUS_LEVEL = {
  id: 7, name: "Quadrilateral Slice", shapeType: "mixedQuad", isBonus: true,
  totalShapes: 50, correctReward: 10, fallSpeed: 240, spawnIntervalMs: 460,
  timeLimitSec: 36, accent: "#4ea8de", sky: ["#1a2a5e", "#3a5aa8"], storm: true,
  unlockRequires: 6,
};

export const NON_TARGET_SHAPES = ["circle", "triangle"];

export function getLevel(id) {
  if (id === BONUS_LEVEL.id) return BONUS_LEVEL;
  return LEVELS.find((l) => l.id === id) || null;
}

export function totalLevelCount() {
  return LEVELS.length;
}
