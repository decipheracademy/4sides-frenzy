// test/levels_test.mjs
// Verifies level data matches the spec's explicit requirements: higher
// levels have more shapes, faster speed, and higher rewards (sections
// 14, 15, 18), each level maps to a distinct real quadrilateral, and the
// Level-2-is-a-real-rectangle content fix is actually in place.
import { LEVELS, BONUS_LEVEL, getLevel, totalLevelCount } from "../src/data/levels.js";
import { QUAD_TYPES, isQuadrilateral } from "../src/core/ShapeRenderer.js";

let errors = [];
function assert(cond, msg) { if (!cond) errors.push(msg); }

assert(totalLevelCount() === 6, "spec requires exactly six levels");
assert(LEVELS.map((l) => l.id).join(",") === "1,2,3,4,5,6", "level ids should run 1-6 in order");

// Spec section 15: higher level = more shapes (strictly increasing)
for (let i = 1; i < LEVELS.length; i++) {
  assert(LEVELS[i].totalShapes > LEVELS[i - 1].totalShapes, `L${LEVELS[i].id} totalShapes should exceed L${LEVELS[i-1].id}`);
}
assert(LEVELS.map((l) => l.totalShapes).join(",") === "20,25,30,35,40,45", "totalShapes should match spec's recommended progression exactly");

// Spec section 14: progressively faster
for (let i = 1; i < LEVELS.length; i++) {
  assert(LEVELS[i].fallSpeed > LEVELS[i - 1].fallSpeed, `L${LEVELS[i].id} fallSpeed should exceed L${LEVELS[i-1].id}`);
}

// Spec section 18: correct-catch reward increases 5..10
assert(LEVELS.map((l) => l.correctReward).join(",") === "5,6,7,8,9,10", "correctReward should be exactly 5,6,7,8,9,10");

// Every level targets a distinct, real quadrilateral (no duplicate shape
// across levels, and no non-quadrilateral content error)
const shapeTypes = LEVELS.map((l) => l.shapeType);
assert(new Set(shapeTypes).size === 6, "every level should target a distinct shape type");
for (const t of shapeTypes) assert(isQuadrilateral(t), `${t} should be a real quadrilateral per ShapeRenderer.QUAD_TYPES`);
assert(shapeTypes.every((t) => QUAD_TYPES.includes(t)), "all level shape types should exist in the renderer");

// Content-accuracy fix check: Level 2 must be an actual rectangle, not a
// stadium/pill shape (there is no "pill" or "capsule" type in the
// renderer at all, so this also structurally guards against regressing).
assert(getLevel(2).shapeType === "rectangle", "Level 2 should be the real 'rectangle' shape type");

// Bonus level
assert(BONUS_LEVEL.id === 7 && BONUS_LEVEL.isBonus === true, "bonus level should exist as id 7, flagged isBonus");
assert(BONUS_LEVEL.unlockRequires === 6, "bonus level should require Level 6 completion");
assert(getLevel(7) === BONUS_LEVEL, "getLevel(7) should resolve to the bonus level");
assert(getLevel(999) === null, "unknown level id should resolve to null, not throw");

console.log(errors.length === 0 ? "ALL CHECKS PASSED (no errors)" : "FAILURES:\n" + errors.join("\n"));
process.exit(errors.length === 0 ? 0 : 1);
