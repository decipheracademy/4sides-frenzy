// test/scoring_test.mjs
// Verifies the exact scoring/accuracy formulas against the spec's own
// worked example (section 19): 8 correct, 2 wrong, 2 missed -> 66.7%.
import { computeAccuracy, computeScore, formatAccuracy } from "../src/core/ScoreCalculator.js";

let errors = [];
function assert(cond, msg) { if (!cond) errors.push(msg); }

// Spec's exact worked example
assert(formatAccuracy(computeAccuracy(8, 2, 2)) === "66.7%", "spec worked example should be 66.7%");

// Edge cases from spec section 19's own display examples
assert(formatAccuracy(100) === "100%", "whole number should show no decimal");
assert(formatAccuracy(computeAccuracy(7, 0, 3)) === "70%", "70% should show no decimal");

// Zero-interaction edge case (game just started) — defined as 100%, not NaN/divide-by-zero
assert(computeAccuracy(0, 0, 0) === 100, "zero interactions should default to 100%, not NaN");

// Avoided incorrect shapes must NOT appear anywhere in this module's inputs
// at all (enforced structurally: computeAccuracy only takes 3 params —
// correct/wrong/missed — with no slot for "avoided", matching spec
// section 22's "no penalty, not counted" requirement).
assert(computeAccuracy.length === 3, "computeAccuracy should take exactly 3 params (no room for avoided-shape count)");

// Score formula: correct*reward - wrong - missed
assert(computeScore(10, 0, 0, 7) === 70, "10 correct at reward 7 should be 70");
assert(computeScore(10, 3, 2, 7) === 65, "10 correct (70) minus 3 wrong minus 2 missed should be 65");
assert(computeScore(0, 5, 5, 10) === -10, "score can go negative");

console.log(errors.length === 0 ? "ALL CHECKS PASSED (no errors)" : "FAILURES:\n" + errors.join("\n"));
process.exit(errors.length === 0 ? 0 : 1);
