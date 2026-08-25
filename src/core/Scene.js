// src/core/Scene.js
// Base Scene class + SceneManager — same proven lifecycle pattern used in
// Rootopia: each screen owns its own DOM, listeners, and animation loop,
// with automatic cleanup on unmount instead of a shared teardown block.

export class Scene {
  constructor(manager) {
    this.manager = manager;
    this.container = null;
    this._rafId = null;
    this._listeners = [];
  }

  init(services) {
    this.audio = services.audio;
    this.save = services.save;
  }

  mount(container, params = {}) {
    this.container = container;
  }

  unmount() {}

  on(target, type, fn, opts) {
    target.addEventListener(type, fn, opts);
    this._listeners.push({ target, type, fn, opts });
  }

  loop(fn) {
    const step = (t) => {
      fn(t);
      this._rafId = requestAnimationFrame(step);
    };
    this._rafId = requestAnimationFrame(step);
  }

  _teardown() {
    if (this._rafId) cancelAnimationFrame(this._rafId);
    this._rafId = null;
    for (const { target, type, fn, opts } of this._listeners) {
      target.removeEventListener(type, fn, opts);
    }
    this._listeners = [];
    this.unmount();
  }
}

export class SceneManager {
  constructor(rootEl, services) {
    this.root = rootEl;
    this.services = services;
    this.scenes = new Map();
    this.current = null;
    this.currentName = null;
  }

  register(name, scene) {
    this.scenes.set(name, scene);
    return this;
  }

  goTo(name, params = {}) {
    const next = this.scenes.get(name);
    if (!next) { console.warn(`[SceneManager] No scene registered as "${name}"`); return; }
    if (this.current) this.current._teardown();
    this.root.innerHTML = "";
    this.current = next;
    this.currentName = name;
    next.init(this.services);
    next.mount(this.root, params);
  }
}
