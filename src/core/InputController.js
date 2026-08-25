// src/core/InputController.js
// Combines all input methods required by spec sections 11-12:
//   - Desktop: Left/Right arrows, A/D
//   - Mobile method 1: on-screen ◀️/▶️ buttons (press-and-hold)
//   - Mobile method 2: touch-drag directly on the basket
//   - Mobile method 3: tap-lanes (tap left/right half of the play area)
//
// Design for "coexist without fighting": keyboard, on-screen buttons, and
// tap-lanes all contribute to a shared set of active left/right sources
// (so releasing one doesn't cancel another that's still held). Dragging
// the basket itself is a separate, higher-priority mode — while a drag
// is active, it overrides directional movement entirely, and ends
// cleanly on pointerup/cancel.

export class InputController {
  constructor() {
    this._leftSources = new Set();
    this._rightSources = new Set();
    this._dragActive = false;
    this._dragX = null;
    this._listeners = [];
  }

  _addLeft(source) { this._leftSources.add(source); }
  _removeLeft(source) { this._leftSources.delete(source); }
  _addRight(source) { this._rightSources.add(source); }
  _removeRight(source) { this._rightSources.delete(source); }

  // -1, 0, or 1 — continuous directional movement from keyboard/buttons/tap-lanes.
  getMoveDirection() {
    const left = this._leftSources.size > 0;
    const right = this._rightSources.size > 0;
    if (left && !right) return -1;
    if (right && !left) return 1;
    return 0;
  }

  // Absolute drag target X (in canvas coordinates), or null if not dragging.
  getDragTargetX() {
    return this._dragActive ? this._dragX : null;
  }

  _bind(target, type, fn, opts) {
    target.addEventListener(type, fn, opts);
    this._listeners.push({ target, type, fn, opts });
  }

  // canvas: the gameplay canvas element (used for tap-lane + drag coordinates).
  // getBasketRect(): () => { x, y, w, h } in canvas-pixel coordinates,
  //   used to decide whether a pointerdown started on the basket (drag)
  //   or elsewhere (tap-lane).
  enable(canvas, getBasketRect) {
    const keydown = (e) => {
      if (["ArrowLeft", "KeyA"].includes(e.code)) { this._addLeft("kbd"); e.preventDefault(); }
      if (["ArrowRight", "KeyD"].includes(e.code)) { this._addRight("kbd"); e.preventDefault(); }
    };
    const keyup = (e) => {
      if (["ArrowLeft", "KeyA"].includes(e.code)) this._removeLeft("kbd");
      if (["ArrowRight", "KeyD"].includes(e.code)) this._removeRight("kbd");
    };
    this._bind(window, "keydown", keydown);
    this._bind(window, "keyup", keyup);

    const toCanvasX = (clientX) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      return (clientX - rect.left) * scaleX;
    };

    const pointerdown = (e) => {
      e.preventDefault();
      const x = toCanvasX(e.clientX);
      const basket = getBasketRect();
      const onBasket = basket && x >= basket.x && x <= basket.x + basket.w;
      if (onBasket) {
        this._dragActive = true;
        this._dragX = x;
      } else {
        const canvasMidX = canvas.width / 2;
        if (x < canvasMidX) this._addLeft("tapLane");
        else this._addRight("tapLane");
      }
    };
    const pointermove = (e) => {
      if (!this._dragActive) return;
      this._dragX = toCanvasX(e.clientX);
    };
    const pointerup = () => {
      this._dragActive = false;
      this._dragX = null;
      this._removeLeft("tapLane");
      this._removeRight("tapLane");
    };
    this._bind(canvas, "pointerdown", pointerdown);
    this._bind(window, "pointermove", pointermove);
    this._bind(window, "pointerup", pointerup);
    this._bind(window, "pointercancel", pointerup);
  }

  // On-screen ◀️/▶️ buttons — bound separately since they live outside
  // the canvas and are pressed/held like a D-pad.
  bindButtons(leftBtn, rightBtn) {
    if (leftBtn) {
      const down = (e) => { e.preventDefault(); this._addLeft("btn"); };
      const up = (e) => { e.preventDefault(); this._removeLeft("btn"); };
      this._bind(leftBtn, "pointerdown", down);
      this._bind(leftBtn, "pointerup", up);
      this._bind(leftBtn, "pointercancel", up);
      this._bind(leftBtn, "pointerleave", up);
    }
    if (rightBtn) {
      const down = (e) => { e.preventDefault(); this._addRight("btn"); };
      const up = (e) => { e.preventDefault(); this._removeRight("btn"); };
      this._bind(rightBtn, "pointerdown", down);
      this._bind(rightBtn, "pointerup", up);
      this._bind(rightBtn, "pointercancel", up);
      this._bind(rightBtn, "pointerleave", up);
    }
  }

  disable() {
    for (const { target, type, fn, opts } of this._listeners) {
      target.removeEventListener(type, fn, opts);
    }
    this._listeners = [];
    this._leftSources.clear();
    this._rightSources.clear();
    this._dragActive = false;
    this._dragX = null;
  }
}
