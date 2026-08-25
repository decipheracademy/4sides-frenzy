import { Scene } from "../core/Scene.js";
import { getLevel } from "../data/levels.js";
import { formatAccuracy } from "../core/ScoreCalculator.js";

export class LevelCompleteScene extends Scene {
  mount(container, { levelId, score, accuracy, isFinalLevel }) {
    super.mount(container);
    if (isFinalLevel) {
      this.manager.goTo("finalComplete", { levelId, score, accuracy });
      return;
    }
    const level = getLevel(levelId);
    const nextLevel = getLevel(levelId + 1);
    container.innerHTML = `
      <section class="screen screen-result screen-result--complete">
        <div class="result-confetti"></div>
        <h1>Level Complete</h1>
        <p class="result-sub">${level.name}</p>
        <div class="result-stats">
          <div class="result-stat"><span class="result-num">${score}</span><span>Score</span></div>
          <div class="result-stat"><span class="result-num">${formatAccuracy(accuracy)}</span><span>Accuracy</span></div>
        </div>
        <div class="result-buttons">
          <button class="btn" id="btn-levels">Levels</button>
          ${nextLevel ? `<button class="btn btn-primary btn-xl" id="btn-next">Next Level</button>` : ""}
        </div>
      </section>
    `;
    this.on(container.querySelector("#btn-levels"), "click", () => { this.audio.click(); this.manager.goTo("levelSelect"); });
    const nextBtn = container.querySelector("#btn-next");
    if (nextBtn) this.on(nextBtn, "click", () => { this.audio.click(); this.manager.goTo("levelIntro", { levelId: nextLevel.id }); });
  }
}
