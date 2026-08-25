import { Scene } from "../core/Scene.js";
import { getLevel } from "../data/levels.js";
import { GameEngine } from "../core/GameEngine.js";
import { formatAccuracy } from "../core/ScoreCalculator.js";

export class GameplayScene extends Scene {
  mount(container, { levelId }) {
    super.mount(container);
    this.levelId = levelId;
    const level = getLevel(levelId);
    this.level = level;

    container.innerHTML = `
      <section class="screen screen-gameplay ${level.storm ? "screen-gameplay--storm" : ""}">
        <div class="gameplay-hud">
          <div class="hud-cell hud-cell--left">
            <span class="hud-label">Level</span>
            <span class="hud-value">${level.isBonus ? "Bonus" : level.id}</span>
          </div>
          <div class="hud-cell hud-cell--center">
            <span class="hud-label">Time</span>
            <span class="hud-value" id="hud-timer">${_fmtTime(level.timeLimitSec)}</span>
          </div>
          <div class="hud-cell hud-cell--right">
            <span class="hud-label">Score</span>
            <span class="hud-value" id="hud-score">0</span>
          </div>
        </div>
        <div class="gameplay-subhud">
          <span id="hud-accuracy">Accuracy: 100%</span>
          <span id="hud-progress">0 / ${level.totalShapes}</span>
          <button class="hud-pause-btn" id="btn-pause" aria-label="Pause">&#10074;&#10074;</button>
        </div>
        <div class="gameplay-stage" id="gameplay-stage">
          <canvas id="game-canvas"></canvas>
        </div>
        <div class="touch-controls">
          <button class="touch-btn" id="btn-left" aria-label="Move left">&#9664;</button>
          <button class="touch-btn" id="btn-right" aria-label="Move right">&#9654;</button>
        </div>
      </section>
    `;

    const canvas = container.querySelector("#game-canvas");
    this.engine = new GameEngine(canvas, level, {
      onHudUpdate: (state) => this._updateHud(state),
      onLevelComplete: (result) => this._finish("levelComplete", result),
      onGameOver: (result) => this._finish("gameOver", result),
      onSound: (name) => this.audio[name]?.(),
    });
    this.engine.bindButtons(container.querySelector("#btn-left"), container.querySelector("#btn-right"));

    this.on(window, "resize", () => this.engine.resize());
    this.on(container.querySelector("#btn-pause"), "click", () => this._togglePause());

    this.engine.start();
  }

  _updateHud(state) {
    this.container.querySelector("#hud-timer").textContent = _fmtTime(state.timeLeft);
    this.container.querySelector("#hud-score").textContent = state.score;
    this.container.querySelector("#hud-accuracy").textContent = `Accuracy: ${formatAccuracy(state.accuracy)}`;
    this.container.querySelector("#hud-progress").textContent = `${state.spawned} / ${state.total}`;
    const timerEl = this.container.querySelector("#hud-timer");
    timerEl.classList.toggle("hud-timer--warning", state.timeLeft <= 10);
  }

  _togglePause() {
    const btn = this.container.querySelector("#btn-pause");
    if (this._paused) {
      this._paused = false;
      this.engine.resume();
      btn.innerHTML = "&#10074;&#10074;";
    } else {
      this._paused = true;
      this.engine.pause();
      btn.innerHTML = "&#9654;";
    }
  }

  _finish(sceneName, result) {
    if (sceneName === "levelComplete") this.audio.levelComplete(); else this.audio.gameOver();
    if (sceneName === "levelComplete") {
      this.save.completeLevel(this.levelId, result.score, result.accuracy);
      const nextLevel = getLevel(this.levelId + 1);
      if (nextLevel && !nextLevel.isBonus) {
        const wasLocked = !this.save.isUnlocked(nextLevel.id);
        this.save.unlock(nextLevel.id);
        if (wasLocked) this.audio.levelUnlock();
      } else if (this.levelId === 6) {
        this.save.unlock(7); // bonus stage
      }
    }
    this.manager.goTo(sceneName, { levelId: this.levelId, ...result, isFinalLevel: this.levelId === 6 });
  }

  unmount() {
    if (this.engine) this.engine.stop();
  }
}

function _fmtTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, "0")}`;
}
