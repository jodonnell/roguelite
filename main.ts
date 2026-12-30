import "./style.css"
import { createStage } from "./src/draw/stage"
import { createView } from "./src/draw/view"
import { createButtons } from "./src/session/buttons"
import { createGame } from "./src/session/game"
import { createLoop } from "./src/session/loop"
import { createSound } from "./src/sound/sound"

const stage = await createStage()
const view = createView(stage)
const query = new URLSearchParams(location.search)
const game = createGame({
  storage: localStorage,
  seed: Number(query.get("seed") ?? Date.now()),
})
const readButtons = createButtons()
const sound = createSound(game)

const loop = createLoop({
  step() {
    const buttons = readButtons()
    game.step(buttons)
    view.step(game.screen)
    sound.step(game, buttons)
  },
})
stage.app.ticker.add(() => {
  loop.advance()
  view.draw(game, loop.alpha())
})
loop.start()

// With ?debug the game can be looked into and changed from the console.
if (query.has("debug")) Object.assign(window, { game })
document.documentElement.dataset.started = "true"
