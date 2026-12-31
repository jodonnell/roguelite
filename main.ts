import "./style.css"
import { hasWebGL, showNeedsWebGL } from "./src/draw/needsWebGL"
import { startPainting } from "./src/draw/pages/painter"
import { createStage } from "./src/draw/stage"
import { createView } from "./src/draw/view"
import { createVolumeView } from "./src/draw/volume"
import { createButtons } from "./src/session/buttons"
import { createComfort } from "./src/session/comfort"
import { createGame } from "./src/session/game"
import { createLoop } from "./src/session/loop"
import { openStorage } from "./src/session/storage"
import { createVolume } from "./src/session/volume"
import { createSound } from "./src/sound/sound"

const startGame = async () => {
  startPainting()
  const stage = await createStage()
  const volumeView = createVolumeView()
  const storage = openStorage()
  const query = new URLSearchParams(location.search)
  const game = createGame({
    storage,
    seed: Number(query.get("seed") ?? Date.now()),
  })
  const buttonReader = createButtons()
  const volume = createVolume(storage)
  const isCalm = matchMedia("(prefers-reduced-motion: reduce)").matches
  const comfort = createComfort(storage, isCalm)
  const view = createView(stage, {
    device: buttonReader.device,
    press: buttonReader.press,
    choose: game.choose,
    volume,
    comfort,
  })
  stage.root.addChild(volumeView.view)
  const sound = createSound(game, volume)

  const loop = createLoop({
    step() {
      const buttons = buttonReader.read()
      const { screen } = game
      volume.step(buttons, screen.name === "run" && screen.isPaused)
      if (!view.isWaiting(screen)) {
        game.step(buttons)
        view.step(game.screen)
      }
      sound.step(game, buttons)
    },
  })
  stage.app.ticker.add(() => {
    loop.advance()
    view.draw(game, loop.alpha())
    volumeView.draw(volume, game.screen)
  })
  loop.start()
  // Another window is used, or a gamepad was pulled out.
  for (const type of ["blur", "gamepaddisconnected"]) {
    window.addEventListener(type, game.goAway)
  }

  // The graphics card may be taken away for a while, as when a laptop wakes up.
  // Nobody can see then, and what is made meanwhile would stay broken.
  const { app } = stage
  app.canvas.addEventListener("webglcontextlost", () => {
    app.stop()
    loop.stop()
  })
  app.canvas.addEventListener("webglcontextrestored", () => {
    // Pixi believes that some pictures are still there, and shows them black.
    app.renderer.resetState()
    app.start()
    loop.start()
  })

  // With ?debug the game can be looked into and changed from the console.
  if (query.has("debug")) Object.assign(window, { game, comfort })
  document.documentElement.dataset.started = "true"
}

if (hasWebGL()) await startGame()
else showNeedsWebGL()
