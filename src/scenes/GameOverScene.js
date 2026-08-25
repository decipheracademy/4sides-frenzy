import { Scene } from "../core/Scene.js";
import { formatAccuracy } from "../core/ScoreCalculator.js";

export class GameOverScene extends Scene {
  mount(container, { levelId, score, accuracy }) {
    super.mount(container);
    container.innerHTML = `
      <section class="screen screen-result screen-result--over">
        <h1>Game Over</h1>
        <p class="result-sub">Time ran out before you finished the level.</p>
        <div class="result-stats">
          <div class="result-stat"><span class="result-num">${score}</span><span>Score</span></div>
          <div class="result-stat"><span class="result-num">${formatAccuracy(accuracy)}</span><span>Accuracy</span></div>
        </div>
        <div class="result-buttons">
          <button class="btn" id="btn-levels">Levels</button>
          <button class="btn btn-primary btn-xl" id="btn-retry">Try Again</button>
        </div>
      </section>
    `;
    this.on(container.querySelector("#btn-levels"), "click", () => { this.audio.click(); this.manager.goTo("levelSelect"); });
    this.on(container.querySelector("#btn-retry"), "click", () => { this.audio.click(); this.manager.goTo("levelIntro", { levelId }); });
  }
}
