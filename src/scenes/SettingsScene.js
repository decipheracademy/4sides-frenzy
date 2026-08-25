import { Scene } from "../core/Scene.js";

export class SettingsScene extends Scene {
  mount(container) {
    super.mount(container);
    container.innerHTML = `
      <section class="screen screen-settings">
        <button class="back-btn" id="btn-back">&larr; Back</button>
        <h1>Settings</h1>
        <div class="settings-card">
          <div class="settings-row"><span>Sound Effects</span><button class="btn" id="btn-sound">${this.save.soundEnabled() ? "On" : "Off"}</button></div>
          <div class="settings-row"><span>Music</span><button class="btn" id="btn-music">${this.save.musicEnabled() ? "On" : "Off"}</button></div>
          <div class="settings-row"><span>Progress</span><button class="btn btn-danger" id="btn-reset">Reset Progress</button></div>
        </div>
      </section>
    `;
    this.on(container.querySelector("#btn-back"), "click", () => { this.audio.click(); this.manager.goTo("home"); });
    this.on(container.querySelector("#btn-sound"), "click", (e) => {
      const on = !this.save.soundEnabled();
      this.save.setSound(on); this.audio.setSound(on);
      e.target.textContent = on ? "On" : "Off";
    });
    this.on(container.querySelector("#btn-music"), "click", (e) => {
      const on = !this.save.musicEnabled();
      this.save.setMusic(on);
      e.target.textContent = on ? "On" : "Off";
    });
    this.on(container.querySelector("#btn-reset"), "click", () => {
      this.save.resetAll();
      this.audio.click();
      this.manager.goTo("home");
    });
  }
}
