import { Scene } from "../core/Scene.js";

export class HomeScene extends Scene {
  mount(container) {
    super.mount(container);
    container.innerHTML = `
      <section class="screen screen-home">
        <canvas id="home-particles"></canvas>
        <div class="home-content">
          <h1 class="home-logo">4Sides Frenzy</h1>
          <p class="home-tagline">Catch the 4-sided shapes. Dodge everything else.</p>
          <div class="home-buttons">
            <button class="btn btn-primary btn-xl" id="btn-play">Play</button>
            <button class="btn btn-lg" id="btn-howto">How To Play</button>
            <button class="btn btn-lg" id="btn-settings">Settings</button>
          </div>
        </div>
      </section>
    `;
    this.on(container.querySelector("#btn-play"), "click", () => { this.audio.click(); this.manager.goTo("levelSelect"); });
    this.on(container.querySelector("#btn-howto"), "click", () => { this.audio.click(); this.manager.goTo("howto"); });
    this.on(container.querySelector("#btn-settings"), "click", () => { this.audio.click(); this.manager.goTo("settings"); });
    this._startParticles(container);
  }

  _startParticles(container) {
    const canvas = container.querySelector("#home-particles");
    const ctx = canvas.getContext("2d");
    const fit = () => { canvas.width = canvas.parentElement.clientWidth; canvas.height = canvas.parentElement.clientHeight; };
    fit();
    this.on(window, "resize", fit);
    const shapes = ["square", "rectangle", "rhombus", "triangle", "circle"];
    const colors = ["#3fae5b", "#4ea8de", "#e0503c", "#ffc93c", "#9b6fd8"];
    import("../core/ShapeRenderer.js").then(({ drawShape }) => {
      const motes = Array.from({ length: 14 }, () => ({
        x: Math.random(), y: Math.random(), r: 10 + Math.random() * 8,
        speed: 0.01 + Math.random() * 0.02, rot: Math.random() * Math.PI,
        type: shapes[Math.floor(Math.random() * shapes.length)],
        color: colors[Math.floor(Math.random() * colors.length)],
      }));
      let last = performance.now();
      this.loop((now) => {
        const dt = Math.min(0.05, (now - last) / 1000); last = now;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (const m of motes) {
          m.y += m.speed * dt;
          if (m.y > 1.05) { m.y = -0.05; m.x = Math.random(); }
          ctx.save();
          ctx.globalAlpha = 0.35;
          drawShape(ctx, m.type, m.x * canvas.width, m.y * canvas.height, m.r, m.color);
          ctx.restore();
        }
      });
    });
  }
}
