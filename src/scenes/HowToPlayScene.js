import { Scene } from "../core/Scene.js";
import { drawShape } from "../core/ShapeRenderer.js";

export class HowToPlayScene extends Scene {
  mount(container) {
    super.mount(container);
    container.innerHTML = `
      <section class="screen screen-howto">
        <button class="back-btn" id="btn-back">&larr; Back</button>
        <h1>How To Play</h1>
        <ol class="howto-steps">
          <li>Catch Or Tap only the shapes with 4 sides</li>
          <li>Move your basket left &#11013;&#65039; and right &#10145;&#65039; to catch shapes.</li>
          <li>Avoid circles and triangles.</li>
        </ol>
        <div class="howto-examples">
          <div class="howto-col howto-col--correct">
            <h3>Catch</h3>
            <canvas id="canvas-correct" width="260" height="90"></canvas>
          </div>
          <div class="howto-col howto-col--avoid">
            <h3>Avoid</h3>
            <canvas id="canvas-avoid" width="260" height="90"></canvas>
          </div>
        </div>
        <button class="btn btn-primary btn-xl" id="btn-start">Start</button>
      </section>
    `;
    this.on(container.querySelector("#btn-back"), "click", () => { this.audio.click(); this.manager.goTo("home"); });
    this.on(container.querySelector("#btn-start"), "click", () => { this.audio.click(); this.manager.goTo("levelSelect"); });

    const correctCtx = container.querySelector("#canvas-correct").getContext("2d");
    drawShape(correctCtx, "square", 50, 45, 30, "#3fae5b");
    drawShape(correctCtx, "rhombus", 130, 45, 30, "#e0503c");
    drawShape(correctCtx, "trapezoid", 210, 45, 30, "#4ea8de");

    const avoidCtx = container.querySelector("#canvas-avoid").getContext("2d");
    drawShape(avoidCtx, "circle", 80, 45, 30, "#ffc93c");
    drawShape(avoidCtx, "triangle", 180, 45, 30, "#1a1a1a");
  }
}
