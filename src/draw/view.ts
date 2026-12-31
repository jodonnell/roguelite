import { Container, Graphics } from "pixi.js"
import type { Game, Screen } from "@/src/session/game"
import { edgeLight } from "./castle"
import { createCursor } from "./cursor"
import { createEffects } from "./effects"
import { createFindsView } from "./finds"
import { createFoesView } from "./foes"
import { paintAhead } from "./glass/part"
import { sendNext } from "./glass/uploads"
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
  /** Whether a run has to wait until its first room can be shown. */
  isWaiting: (screen: Screen) => boolean
  /** Called after each step of the game, to show what happened in it. */
  step: (screen: Screen) => void
  /** Called for each frame, somewhere between two steps. */
  draw: (game: Game, alpha: number) => void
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

  const world = new Container({
    children: [
      room.view,
      leaves.view,
      stands.view,
      things.view,
      trade.view,
      effects.behind,
      finds.back,
      foes.view,
      shots.view,
      hero.view,
      finds.front,
      effects.front,
    ],
  })
  const edge = new Container({ children: [hud.view, story.view] })
  const run = new Container({ children: [world, veil, edge] })
  root.addChild(run, screens.view)

  const isWaiting = (screen: Screen) =>
    screen.name === "run" && screen.run.step === 0 && !room.isReady(screen.run)
  let seen: Screen["name"] | null = null

  return {
    isWaiting,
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
      room.step(now)
      trade.step(now)
      foes.step(now)
      hero.step(now)
      effects.step(now)
      hud.step(now)
      story.step(now)
    },
    draw(game, alpha) {
      const { screen } = game
      // The title's own window is what everybody waits for first.
      if (screen.name !== seen && screens.isPainted(screen)) {
        seen = screen.name
        const next = screen.name === "run" ? screen.run : game.foresee()
        if (next) room.prepare(next)
      }
      room.load()
      sendNext(app.renderer)
      paintAhead(app.renderer)
      // After a long wait, it goes on from where it was.
      const seconds = Math.min(0.25, app.ticker.elapsedMS / 1000)
      const isEnding = screen.name === "summary" && !screens.isCovering()
      const stays = isWaiting(screen)
      run.visible = (screen.name === "run" && !stays) || isEnding
      if (screen.name === "run" && !screen.isPaused) {
        const { x, y } = effects.shake()
        const camera = room.camera(screen.run, alpha)
        world.position.set(camera.x + x, camera.y + y)
        world.scale.set(camera.scale)
        leaves.draw(screen.run, alpha)
        stands.draw(screen.run, alpha)
        things.draw(screen.run, alpha)
        trade.draw(screen.run, alpha)
        finds.draw(screen.run, alpha)
        foes.draw(screen.run, alpha)
        shots.draw(screen.run, alpha)
        hero.draw(screen.run, alpha)
        effects.draw(alpha)
        hud.draw(game, seconds)
        edge.alpha = edgeLight(screen.run, alpha)
        edge.visible = edge.alpha > 0
      }
      showCursor(
        screen.name !== "run" || screen.isPaused || !!screen.run.finds.offer,
      )
      // The last page stays until there is something to see behind it.
      screens.draw(game, seconds, stays)
    },
  }
}
