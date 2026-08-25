// src/main.js
// Entry point. Registers every scene with the SceneManager and boots
// into Home. All screen logic lives in src/scenes/; this file is
// intentionally thin.

import { SceneManager } from "./core/Scene.js";
import { AudioManager } from "./core/AudioManager.js";
import { SaveManager } from "./core/SaveManager.js";
import { HomeScene } from "./scenes/HomeScene.js";
import { HowToPlayScene } from "./scenes/HowToPlayScene.js";
import { LevelSelectScene } from "./scenes/LevelSelectScene.js";
import { LevelIntroScene } from "./scenes/LevelIntroScene.js";
import { GameplayScene } from "./scenes/GameplayScene.js";
import { LevelCompleteScene } from "./scenes/LevelCompleteScene.js";
import { GameOverScene } from "./scenes/GameOverScene.js";
import { FinalCompleteScene } from "./scenes/FinalCompleteScene.js";
import { SettingsScene } from "./scenes/SettingsScene.js";

function boot() {
  const root = document.getElementById("app");
  const audio = new AudioManager();
  const save = new SaveManager();
  audio.setSound(save.soundEnabled());

  document.addEventListener("pointerdown", () => audio.unlock(), { once: true });

  const manager = new SceneManager(root, { audio, save });
  manager
    .register("home", new HomeScene(manager))
    .register("howto", new HowToPlayScene(manager))
    .register("levelSelect", new LevelSelectScene(manager))
    .register("levelIntro", new LevelIntroScene(manager))
    .register("gameplay", new GameplayScene(manager))
    .register("levelComplete", new LevelCompleteScene(manager))
    .register("gameOver", new GameOverScene(manager))
    .register("finalComplete", new FinalCompleteScene(manager))
    .register("settings", new SettingsScene(manager));

  manager.goTo("home");
}

boot();
