import { Scene } from "../core/Scene.js";
import { getLevel } from "../data/levels.js";
import { drawShape } from "../core/ShapeRenderer.js";

export class LevelIntroScene extends Scene {
  mount(container, { levelId }) {
    super.mount(container);
    const level = getLevel(levelId);
    container.innerHTML = `
      <section class="screen screen-levelintro" style="background:linear-gradient(160deg, ${level.sky[0]}, ${level.sky[1]})">
        <div class="levelintro-card">
          <canvas id="levelintro-canvas" width="120" height="120"></canvas>
          <h2>${level.isBonus ? "Bonus Level" : `Level ${level.id}`}</h2>
          <h1>${level.name}</h1>
          <p>Catch every ${_shapeLabel(level)} you see. Avoid circles and triangles.</p>
          <p class="levelintro-meta">${level.totalShapes} shapes &middot; ${level.timeLimitSec}s &middot; +${level.correctReward} per catch</p>
        </div>
        <button class="btn btn-primary btn-xl" id="btn-go">Go!</button>
      </section>
    `;
    const ctx = container.querySelector("#levelintro-canvas").getContext("2d");
    drawShape(ctx, level.shapeType === "mixedQuad" ? "kite" : level.shapeType, 60, 60, 44, level.accent);

    this.on(container.querySelector("#btn-go"), "click", () => {
      this.audio.click();
      this.manager.goTo("gameplay", { levelId });
    });
  }
}

function _shapeLabel(level) {
  if (level.shapeType === "mixedQuad") return "4-sided shape";
  return level.shapeType;
}
