// src/core/ShapeRenderer.js
// Bold, flat, geometric shape primitives for canvas — thick ink outlines,
// solid fills, consistent with the design language proven in ZapLab and
// Rootopia. Every shape is drawn centered at (x, y) with a given radius.
//
// GEOMETRIC ACCURACY NOTE: "rectangle" is drawn as an actual rectangle
// (4 straight sides, right angles, lightly rounded corners) — not a
// stadium/capsule shape. See levels.js for why that distinction matters
// in a shape-counting game.

const INK = "#1a2140";

function strokeFill(ctx, color) {
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

export function drawSquare(ctx, x, y, r, color) {
  const s = r * 1.5;
  const radius = Math.min(6, s * 0.15);
  ctx.beginPath();
  ctx.roundRect(x - s / 2, y - s / 2, s, s, radius);
  strokeFill(ctx, color);
}

export function drawRectangle(ctx, x, y, r, color) {
  const w = r * 1.9, h = r * 1.15;
  const radius = Math.min(6, h * 0.2);
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - h / 2, w, h, radius);
  strokeFill(ctx, color);
}

export function drawRhombus(ctx, x, y, r, color) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.lineTo(x + r * 0.85, y);
  ctx.lineTo(x, y + r);
  ctx.lineTo(x - r * 0.85, y);
  ctx.closePath();
  strokeFill(ctx, color);
}

export function drawParallelogram(ctx, x, y, r, color) {
  const w = r * 1.7, h = r, skew = r * 0.55;
  ctx.beginPath();
  ctx.moveTo(x - w / 2 + skew, y - h / 2);
  ctx.lineTo(x + w / 2, y - h / 2);
  ctx.lineTo(x + w / 2 - skew, y + h / 2);
  ctx.lineTo(x - w / 2, y + h / 2);
  ctx.closePath();
  strokeFill(ctx, color);
}

export function drawTrapezoid(ctx, x, y, r, color) {
  const wTop = r * 0.9, wBottom = r * 1.7, h = r;
  ctx.beginPath();
  ctx.moveTo(x - wTop / 2, y - h / 2);
  ctx.lineTo(x + wTop / 2, y - h / 2);
  ctx.lineTo(x + wBottom / 2, y + h / 2);
  ctx.lineTo(x - wBottom / 2, y + h / 2);
  ctx.closePath();
  strokeFill(ctx, color);
}

export function drawKite(ctx, x, y, r, color) {
  // Two pairs of adjacent equal sides, deliberately asymmetric top/bottom
  // (short top lobe, long tail) so it reads as a real kite silhouette
  // rather than a re-colored rhombus, which is symmetric top-to-bottom.
  ctx.beginPath();
  ctx.moveTo(x, y - r * 0.65);
  ctx.lineTo(x + r * 0.78, y - r * 0.05);
  ctx.lineTo(x, y + r * 1.25);
  ctx.lineTo(x - r * 0.78, y - r * 0.05);
  ctx.closePath();
  strokeFill(ctx, color);
}

export function drawCircle(ctx, x, y, r, color) {
  ctx.beginPath();
  ctx.arc(x, y, r * 0.85, 0, Math.PI * 2);
  strokeFill(ctx, color);
}

export function drawTriangle(ctx, x, y, r, color) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.lineTo(x + r * 0.95, y + r * 0.75);
  ctx.lineTo(x - r * 0.95, y + r * 0.75);
  ctx.closePath();
  strokeFill(ctx, color);
}

const DRAWERS = {
  square: drawSquare,
  rectangle: drawRectangle,
  rhombus: drawRhombus,
  parallelogram: drawParallelogram,
  trapezoid: drawTrapezoid,
  kite: drawKite,
  circle: drawCircle,
  triangle: drawTriangle,
};

export const QUAD_TYPES = ["square", "rectangle", "rhombus", "parallelogram", "trapezoid", "kite"];

export function drawShape(ctx, type, x, y, r, color) {
  const fn = DRAWERS[type] || drawSquare;
  fn(ctx, x, y, r, color);
}

export function isQuadrilateral(type) {
  return QUAD_TYPES.includes(type);
}
