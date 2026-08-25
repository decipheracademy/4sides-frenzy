import { Scene } from "../core/Scene.js";
import { LEVELS } from "../data/levels.js";
import { formatAccuracy } from "../core/ScoreCalculator.js";

export class FinalCompleteScene extends Scene {
  mount(container, { score, accuracy }) {
    super.mount(container);
    const totalBestScore = LEVELS.reduce((sum, l) => sum + this.save.getBestScore(l.id), 0);
    const avgAccuracy = LEVELS.reduce((sum, l) => sum + this.save.getBestAccuracy(l.id), 0) / LEVELS.length;
    const completedCount = LEVELS.filter((l) => this.save.isCompleted(l.id)).length;

    container.innerHTML = `
      <section class="screen screen-result screen-result--complete">
        <div class="result-confetti"></div>
        <h1>4Sides Frenzy Complete!</h1>
        <p class="result-sub">You've caught your way through every garden.</p>
        <div class="result-stats">
          <div class="result-stat"><span class="result-num">${totalBestScore}</span><span>Total Best Score</span></div>
          <div class="result-stat"><span class="result-num">${formatAccuracy(avgAccuracy)}</span><span>Average Accuracy</span></div>
          <div class="result-stat"><span class="result-num">${completedCount}/${LEVELS.length}</span><span>Levels Completed</span></div>
        </div>
        <div class="result-buttons">
          <button class="btn" id="btn-home">Home</button>
          <button class="btn" id="btn-levels">Levels</button>
          <button class="btn btn-primary btn-xl" id="btn-again">Play Again</button>
        </div>
      </section>
    `;
    this.on(container.querySelector("#btn-home"), "click", () => { this.audio.click(); this.manager.goTo("home"); });
    this.on(container.querySelector("#btn-levels"), "click", () => { this.audio.click(); this.manager.goTo("levelSelect"); });
    this.on(container.querySelector("#btn-again"), "click", () => { this.audio.click(); this.manager.goTo("levelIntro", { levelId: 1 }); });
  }
}
