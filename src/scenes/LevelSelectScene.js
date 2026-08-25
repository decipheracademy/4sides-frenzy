import { Scene } from "../core/Scene.js";
import { LEVELS, BONUS_LEVEL } from "../data/levels.js";
import { drawShape } from "../core/ShapeRenderer.js";

export class LevelSelectScene extends Scene {
  mount(container) {
    super.mount(container);
    const bonusUnlocked = this.save.isUnlocked(6) && this.save.isCompleted(6);
    const allLevels = bonusUnlocked ? [...LEVELS, BONUS_LEVEL] : LEVELS;

    container.innerHTML = `
      <section class="screen screen-levelselect">
        <button class="back-btn" id="btn-back">&larr; Home</button>
        <h1>Choose Your Level</h1>
        <div class="level-grid" id="level-grid">
          ${allLevels.map((l) => {
            const unlocked = this.save.isUnlocked(l.id);
            const completed = this.save.isCompleted(l.id);
            return `
              <button class="level-card ${unlocked ? "" : "locked"} ${l.isBonus ? "bonus" : ""}" data-level="${l.id}" ${unlocked ? "" : "disabled"}>
                <canvas class="level-card-canvas" data-shape="${l.shapeType === "mixedQuad" ? "kite" : l.shapeType}" data-color="${l.accent}" width="80" height="80"></canvas>
                <h3>${l.isBonus ? "Bonus" : "Level " + l.id}</h3>
                <p class="level-card-name">${l.name}</p>
                ${completed ? `<span class="level-card-badge">&#9733; ${Math.round(this.save.getBestAccuracy(l.id))}%</span>` : ""}
                ${!unlocked ? `<span class="level-card-lock">&#128274;</span>` : ""}
              </button>
            `;
          }).join("")}
        </div>
      </section>
    `;
    this.on(container.querySelector("#btn-back"), "click", () => { this.audio.click(); this.manager.goTo("home"); });

    container.querySelectorAll(".level-card-canvas").forEach((c) => {
      const ctx = c.getContext("2d");
      drawShape(ctx, c.dataset.shape, 40, 40, 26, c.dataset.color);
    });

    container.querySelectorAll(".level-card:not(.locked)").forEach((btn) => {
      this.on(btn, "click", () => {
        this.audio.click();
        this.manager.goTo("levelIntro", { levelId: Number(btn.dataset.level) });
      });
    });
  }
}
