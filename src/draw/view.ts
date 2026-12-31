import { Container, Graphics } from "pixi.js"
import type { Game, Screen } from "@/src/session/game"
import { createCamera } from "./camera"
import { createEffects } from "./effects"
import { createFoesView } from "./foes"
import { paintAhead } from "./glass/part"
import { createHeroView } from "./hero"
import { createHud } from "./hud"
import { createLeavesView } from "./leaves"
import { INK } from "./look"
import { createRoomView } from "./room"
import { createScreens } from "./screens"
import { createShotsView } from "./shots"
import { STAGE_HEIGHT, STAGE_WIDTH, type Stage } from "./stage"
import { createStory } from "./story"
import { createThingsView } from "./things"

type View = Readonly<{
  /** Called after each step of the game, to show what happened in it. */
  step: (screen: Screen) => void
  /** Called for each frame, somewhere between two steps. */
  draw: (game: Game, alpha: number) => void
}>

const VEIL_FADE = 0.86

export const createView = ({ app, root }: Stage): View => {
  const camera = createCamera()
  const room = createRoomView(camera)
  const leaves = createLeavesView()
  const things = createThingsView()
  const foes = createFoesView()
  const shots = createShotsView()
  const hero = createHeroView()
  const effects = createEffects()
  const hud = createHud()
  const story = createStory()
  const screens = createScreens()
  /** It covers a room for a moment when the hero comes in. */
  const veil = new Graphics().rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT).fill(INK)
  veil.alpha = 0

  const world = new Container({
    children: [
      room.view,
      leaves.view,
      things.view,
      foes.view,
      shots.view,
      hero.view,
      effects.view,
    ],
  })
  const run = new Container({
    children: [world, veil, room.note, hud.view, story.view],
  })
  root.addChild(run, screens.view)

  return {
    step(screen) {
      if (screen.name !== "run" || screen.isPaused) return
      const { run: now } = screen
      if (now.step <= 1 || now.events.some(({ type }) => type === "room")) {
        veil.alpha = 1
      }
      veil.alpha = veil.alpha < 0.02 ? 0 : veil.alpha * VEIL_FADE
      camera.step(now)
      room.step(now)
      foes.step(now)
      hero.step(now)
      effects.step(now)
      story.step(now)
    },
    draw(game, alpha) {
      const { screen } = game
      paintAhead(app.renderer, screen.name === "run" ? "run" : "page")
      run.visible = screen.name === "run"
      if (screen.name === "run" && !screen.isPaused) {
        const { x, y } = effects.shake()
        const seen = camera.at(alpha)
        // On whole pixels of the screen, or the glass would shimmer as it goes by.
        const pixels = root.scale.x * app.renderer.resolution
        const whole = (value: number) => Math.round(value * pixels) / pixels
        world.position.set(x - whole(seen.x), y - whole(seen.y))
        room.draw(alpha)
        leaves.draw(screen.run, alpha)
        things.draw(screen.run, alpha)
        foes.draw(screen.run, alpha)
        shots.draw(screen.run, alpha)
        hero.draw(screen.run, alpha)
        effects.draw(alpha)
        hud.draw(screen.run)
      }
      screens.draw(screen, game.legacy)
    },
  }
}
