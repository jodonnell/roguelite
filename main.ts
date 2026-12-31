import "./style.css"
import { hasWebGL, showNeedsWebGL } from "./src/draw/needsWebGL"
import { createStage } from "./src/draw/stage"
import { createView } from "./src/draw/view"
import { createVolumeView } from "./src/draw/volume"
import { createBindings } from "./src/session/bindings"
import { createButtons } from "./src/session/buttons"
import { createComfort } from "./src/session/comfort"
import { createGame } from "./src/session/game"
import { askForNames, createKeyNames } from "./src/session/keyNames"
import { createLoop } from "./src/session/loop"
import { createRumble } from "./src/session/rumble"
import { openStorage } from "./src/session/storage"
import { createVolume } from "./src/session/volume"
import { createSound } from "./src/sound/sound"

const startGame = async () => {
  const stage = await createStage()
  const volumeView = createVolumeView()
  const storage = openStorage()
  const query = new URLSearchParams(location.search)
  const game = createGame({
    storage,
    seed: Number(query.get("seed") ?? Date.now()),
  })
  const bindings = createBindings(storage)
  const names = createKeyNames(storage)
  void askForNames(names.learnAll)
  const buttonReader = createButtons({ bindings, names })
  const volume = createVolume(storage)
  const comfort = createComfort(
    storage,
    matchMedia("(prefers-reduced-motion: reduce)").matches,
  )
  const rumble = createRumble({ comfort, pad: buttonReader.pad })
  const view = createView(stage, {
    device: buttonReader.device,
    press: buttonReader.press,
    choose: game.choose,
    volume,
  })
  stage.root.addChild(volumeView.view)
  const sound = createSound(game, volume)

  const loop = createLoop({
    step() {
      const { screen } = game
      const isPaused = screen.name === "run" && screen.isPaused
      const buttons = buttonReader.read(screen.name !== "run" || isPaused)
      volume.step(buttons, isPaused)
      game.step(buttons)
      view.step(game.screen)
      rumble.step(game)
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

  // With ?debug the game can be looked into and changed from the console.
  if (query.has("debug")) Object.assign(window, { game, comfort })
  document.documentElement.dataset.started = "true"
}

if (hasWebGL()) await startGame()
else showNeedsWebGL()
