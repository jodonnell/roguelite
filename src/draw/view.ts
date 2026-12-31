import { Container, Graphics } from "pixi.js"
import type { Game, Screen } from "@/src/session/game"
import type { Run } from "@/src/sim/state"
import { edgeLight } from "./castle"
import { createCursor } from "./cursor"
import { createEffects } from "./effects"
import { createFindsView } from "./finds"
import { createFoesView } from "./foes"
import { paintAhead } from "./glass/part"
import { castleLight } from "./glass/nightfall"
import { createHeroView } from "./hero"
import { createHud } from "./hud"
import { createLeavesView } from "./leaves"
import { INK } from "./look"
import type { Hands } from "./pages/page"
import { createRoomView } from "./room"
import { createScreens } from "./screens"
import { createTradeView } from "./seller"
import { createShotsView } from "./shots"
import { STAGE_HEIGHT, STAGE_WIDTH, type Stage } from "./stage"
import { createStandsView } from "./stands"
import { createStory } from "./story"
import { createThingsView } from "./things"

type View = Readonly<{
  /** Called after each step of the game, to show what happened in it. */
  step: (screen: Screen) => void
  /** Called for each frame, somewhere between two steps. */
  draw: (game: Game, alpha: number) => void
}>

/** A part of what is seen of the room. Some only stand there. */
type Layer = Readonly<{
  view: Container
  step?: (run: Run) => void
  draw?: (run: Run, alpha: number) => void
}>

const VEIL_FADE = 0.86

export const createView = ({ app, root }: Stage, hands: Hands): View => {
  // What hurts comes first, so that its glass is painted before all else.
  const shots = createShotsView()
  const room = createRoomView()
  const leaves = createLeavesView()
  const things = createThingsView()
  const trade = createTradeView(hands)
  const finds = createFindsView()
  const foes = createFoesView()
  const hero = createHeroView()
  const stands = createStandsView()
  const effects = createEffects(hands.comfort)
  const hud = createHud(hands)
  const story = createStory()
  const screens = createScreens(hands)
  const showCursor = createCursor(app)
  /** It covers the first room of a run for a moment. */
  const veil = new Graphics().rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT).fill(INK)
  veil.alpha = 0

  /** From the back to the front. In this order they step, and are drawn. */
  const layers: readonly Layer[] = [
    room,
    leaves,
    stands,
    things,
    trade,
    { view: effects.behind },
    { view: finds.back, draw: finds.draw },
    foes,
    shots,
    hero,
    { view: finds.front },
    {
      view: effects.front,
      step: effects.step,
      draw: (_run, alpha) => effects.draw(alpha),
    },
  ]
  const world = new Container({ children: layers.map(({ view }) => view) })
  const edge = new Container({ children: [hud.view, story.view] })
  const run = new Container({ children: [world, veil, edge] })
  root.addChild(run, screens.view)

  return {
    step(screen) {
      if (screen.name !== "run" || screen.isPaused) return
      const { run: now } = screen
      if (now.step <= 1) veil.alpha = 1
      veil.alpha = veil.alpha < 0.02 ? 0 : veil.alpha * VEIL_FADE
      // When the hero falls, only its own glass still glows.
      const light = Math.round(255 * (0.1 + 0.9 * castleLight(now)))
      for (const { view } of [leaves, things, foes]) {
        view.tint = light * 0x10101
      }
      for (const { step } of layers) step?.(now)
      hud.step(now)
      story.step(now)
    },
    draw(game, alpha) {
      const { screen } = game
      paintAhead(app.renderer, screen.name === "run" ? "run" : "page")
      // After a long wait, it goes on from where it was.
      const seconds = Math.min(0.25, app.ticker.elapsedMS / 1000)
      const isEnding = screen.name === "summary" && !screens.isCovering()
      run.visible = screen.name === "run" || isEnding
      if (screen.name === "run" && !screen.isPaused) {
        const { x, y } = effects.shake()
        const camera = room.camera(screen.run, alpha)
        world.position.set(camera.x + x, camera.y + y)
        world.scale.set(camera.scale)
        for (const { draw } of layers) draw?.(screen.run, alpha)
        hud.draw(game, seconds)
        edge.alpha = edgeLight(screen.run, alpha)
        edge.visible = edge.alpha > 0
      }
      showCursor(
        screen.name !== "run" || screen.isPaused || !!screen.run.finds.offer,
      )
      screens.draw(game, seconds)
    },
  }
}
