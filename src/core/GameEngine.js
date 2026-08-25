// src/core/GameEngine.js
// The ONE reusable gameplay engine (spec section 44 — do not duplicate
// this per level). Every level, including the bonus stage, is this same
// engine driven entirely by a level config object from src/data/levels.js.
//
// Scoring/accuracy formulas are exact per spec sections 17-22 and are
// unit-tested in test/scoring_test.mjs against the worked example in the
// spec (8 correct, 2 wrong, 2 missed -> 66.7%).

import { InputController } from "./InputController.js";
import { drawShape, isQuadrilateral } from "./ShapeRenderer.js";
import { NON_TARGET_SHAPES } from "../data/levels.js";
import { computeScore, computeAccuracy } from "./ScoreCalculator.js";

const BASKET_SPEED = 420; // px/s, keyboard/button/tap-lane movement
const SHAPE_RADIUS = 30;
const CATCH_MARGIN = 8; // extra forgiveness on basket hitbox

const DISTRACTOR_COLORS = {
  circle: ["#ffffff", "#ffe066", "#c9c2b0", "#ff9fc4"],
  triangle: ["#1a1a1a", "#e0503c", "#4ea8de", "#8a8a8a"],
};
const TARGET_COLORS = ["#3fae5b", "#4ea8de", "#e0503c", "#ff8c1a", "#9b6fd8", "#ffc93c", "#ff5a8c", "#2bb673"];

export class GameEngine {
  constructor(canvas, level, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.level = level;
    this.callbacks = callbacks; // onHudUpdate, onLevelComplete, onGameOver

    this.input = new InputController();
    this.shapes = [];
    this.popups = []; // floating score-feedback text

    this.spawnedCount = 0;
    this.resolvedCount = 0;
    this.correctCatches = 0;
    this.wrongCatches = 0;
    this.missedCorrect = 0;

    this.timeLeft = level.timeLimitSec;
    this._spawnAccumMs = 0;
    this._ended = false;
    this._paused = false;
    this._rafId = null;
    this._lastT = null;

    this.basket = { x: 0, y: 0, w: 100, h: 46 };
    this._catchFlash = 0;   // >0 = brief "correct catch" bounce
    this._wrongFlash = 0;   // >0 = brief "wrong catch" shake/red flash

    this._resize();
    this.input.enable(canvas, () => ({ ...this.basket }));
  }

  bindButtons(leftBtn, rightBtn) { this.input.bindButtons(leftBtn, rightBtn); }

  _resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.canvas.width = Math.max(320, Math.floor(rect.width));
    this.canvas.height = Math.max(360, Math.floor(rect.height));
    this.basket.y = this.canvas.height - 54;
    this.basket.x = Math.min(this.basket.x, this.canvas.width - this.basket.w);
  }

  resize() { this._resize(); }

  start() {
    this.basket.x = this.canvas.width / 2 - this.basket.w / 2;
    this._lastT = performance.now();
    this._rafId = requestAnimationFrame(this._tick.bind(this));
    this._emitHud();
  }

  pause() { this._paused = true; }
  resume() { this._paused = false; this._lastT = performance.now(); }

  stop() {
    if (this._rafId) cancelAnimationFrame(this._rafId);
    this._rafId = null;
    this.input.disable();
  }

  _tick(now) {
    if (this._ended) return;
    const dt = Math.min(0.05, (now - this._lastT) / 1000);
    this._lastT = now;
    if (!this._paused) this._update(dt);
    this._render();
    this._rafId = requestAnimationFrame(this._tick.bind(this));
  }

  _update(dt) {
    // Timer
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this._finish(false); // time expired before level completed -> Game Over
      return;
    }

    // Basket movement: drag takes priority over directional input.
    const dragX = this.input.getDragTargetX();
    if (dragX !== null) {
      this.basket.x = dragX - this.basket.w / 2;
    } else {
      const dir = this.input.getMoveDirection();
      this.basket.x += dir * BASKET_SPEED * dt;
    }
    this.basket.x = Math.max(0, Math.min(this.canvas.width - this.basket.w, this.basket.x));

    // Spawning
    if (this.spawnedCount < this.level.totalShapes) {
      this._spawnAccumMs += dt * 1000;
      if (this._spawnAccumMs >= this.level.spawnIntervalMs) {
        this._spawnAccumMs = 0;
        this._spawnShape();
      }
    }

    // Shape movement + resolution
    for (let i = this.shapes.length - 1; i >= 0; i--) {
      const s = this.shapes[i];
      s.y += this.level.fallSpeed * dt;

      const caught =
        s.y + SHAPE_RADIUS >= this.basket.y - CATCH_MARGIN &&
        s.y - SHAPE_RADIUS <= this.basket.y + this.basket.h &&
        s.x + SHAPE_RADIUS >= this.basket.x - CATCH_MARGIN &&
        s.x - SHAPE_RADIUS <= this.basket.x + this.basket.w + CATCH_MARGIN;

      if (caught) {
        this.shapes.splice(i, 1);
        this._resolveCatch(s);
        continue;
      }
      if (s.y - SHAPE_RADIUS > this.canvas.height) {
        this.shapes.splice(i, 1);
        this._resolvePassThrough(s);
      }
    }

    if (this._catchFlash > 0) this._catchFlash -= dt;
    if (this._wrongFlash > 0) this._wrongFlash -= dt;

    for (let i = this.popups.length - 1; i >= 0; i--) {
      const p = this.popups[i];
      p.life -= dt;
      p.y -= 40 * dt;
      if (p.life <= 0) this.popups.splice(i, 1);
    }

    // Completion: every spawned shape resolved, all shapes spawned, time remains.
    if (this.spawnedCount >= this.level.totalShapes && this.shapes.length === 0 && !this._ended) {
      this._finish(true);
    }
  }

  _spawnShape() {
    const isTarget = Math.random() < 0.6;
    let type, color;
    if (isTarget) {
      type = this.level.shapeType === "mixedQuad"
        ? ["square", "rectangle", "rhombus", "parallelogram", "trapezoid", "kite"][Math.floor(Math.random() * 6)]
        : this.level.shapeType;
      color = TARGET_COLORS[Math.floor(Math.random() * TARGET_COLORS.length)];
    } else {
      type = NON_TARGET_SHAPES[Math.floor(Math.random() * NON_TARGET_SHAPES.length)];
      color = DISTRACTOR_COLORS[type][Math.floor(Math.random() * DISTRACTOR_COLORS[type].length)];
    }

    // Minimum horizontal spacing from other near-top shapes so spawns
    // don't stack on top of each other (spec section 13).
    const margin = SHAPE_RADIUS + 10;
    let x = margin + Math.random() * (this.canvas.width - margin * 2);
    const recentlySpawned = this.shapes.filter((s) => s.y < SHAPE_RADIUS * 3);
    for (let attempt = 0; attempt < 5 && recentlySpawned.some((s) => Math.abs(s.x - x) < SHAPE_RADIUS * 2.2); attempt++) {
      x = margin + Math.random() * (this.canvas.width - margin * 2);
    }

    this.shapes.push({ type, color, x, y: -SHAPE_RADIUS, isTarget });
    this.spawnedCount += 1;
  }

  _resolveCatch(shape) {
    this.resolvedCount += 1;
    if (shape.isTarget) {
      this.correctCatches += 1;
      this._addScorePopup(`+${this.level.correctReward}`, "#2bb673", shape.x, shape.y);
      this._catchFlash = 0.22;
      this.callbacks.onSound?.("correctCatch");
    } else {
      this.wrongCatches += 1;
      this._addScorePopup("-1", "#e0503c", shape.x, shape.y);
      this._wrongFlash = 0.3;
      this.callbacks.onSound?.("wrongCatch");
    }
    this._emitHud();
  }

  _resolvePassThrough(shape) {
    this.resolvedCount += 1;
    if (shape.isTarget) {
      // Missed a correct target — a real error per spec section 20.
      this.missedCorrect += 1;
      this._addScorePopup("-1", "#ff8c1a", shape.x, this.canvas.height - 30);
      this.callbacks.onSound?.("miss");
      this._emitHud();
    }
    // Non-target shapes passing through = successfully avoided, no
    // penalty, not counted in accuracy at all (spec section 22).
  }

  _addScorePopup(label, color, x, y) {
    this.popups.push({ text: label, color, x, y, life: 0.8, maxLife: 0.8 });
  }

  get score() {
    return computeScore(this.correctCatches, this.wrongCatches, this.missedCorrect, this.level.correctReward);
  }

  get accuracy() {
    return computeAccuracy(this.correctCatches, this.wrongCatches, this.missedCorrect);
  }

  _emitHud() {
    this.callbacks.onHudUpdate?.({
      score: this.score,
      accuracy: this.accuracy,
      spawned: this.spawnedCount,
      total: this.level.totalShapes,
      timeLeft: Math.max(0, this.timeLeft),
    });
  }

  _finish(completed) {
    if (this._ended) return;
    this._ended = true;
    this.stop();
    const result = { score: this.score, accuracy: this.accuracy };
    if (completed) this.callbacks.onLevelComplete?.(result);
    else this.callbacks.onGameOver?.(result);
  }

  _render() {
    const ctx = this.ctx;
    const w = this.canvas.width, h = this.canvas.height;

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, this.level.sky[0]);
    grad.addColorStop(1, this.level.sky[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // ground band
    ctx.fillStyle = "rgba(255,255,255,0.15)";
    ctx.fillRect(0, h - 20, w, 20);

    for (const s of this.shapes) drawShape(ctx, s.type, s.x, s.y, SHAPE_RADIUS, s.color);

    this._drawBasket();

    for (const p of this.popups) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.font = "bold 20px Arial";
      ctx.textAlign = "center";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      ctx.strokeText(p.text, p.x, p.y);
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    }
  }

  _drawBasket() {
    const ctx = this.ctx;
    const b = this.basket;
    const squash = this._catchFlash > 0 ? 1 + Math.sin(this._catchFlash * 20) * 0.08 : 1;
    const shake = this._wrongFlash > 0 ? Math.sin(this._wrongFlash * 40) * 6 : 0;

    ctx.save();
    ctx.translate(b.x + b.w / 2 + shake, b.y + b.h / 2);
    ctx.scale(squash, 1 / squash);
    ctx.beginPath();
    ctx.moveTo(-b.w / 2, -b.h / 2);
    ctx.lineTo(b.w / 2, -b.h / 2);
    ctx.lineTo(b.w / 2 - 8, b.h / 2);
    ctx.lineTo(-b.w / 2 + 8, b.h / 2);
    ctx.closePath();
    ctx.fillStyle = this._wrongFlash > 0 ? "#e0503c" : "#c98f4e";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#1a2140";
    ctx.stroke();
    ctx.strokeStyle = "rgba(26,33,64,0.35)";
    ctx.lineWidth = 2;
    for (let i = 1; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-b.w / 2 + (b.w / 3) * i - 4, -b.h / 2);
      ctx.lineTo(-b.w / 2 + (b.w / 3) * i - 2, b.h / 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}
