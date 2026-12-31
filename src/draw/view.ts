import { Container, Graphics } from "pixi.js"
import type { Game, Screen } from "@/src/session/game"
import { createCamera } from "./camera"
import { edgeLight } from "./castle"
import { createCursor } from "./cursor"
import { createEffects } from "./effects"
import { createFlashes } from "./flashes"
import { createFindsView } from "./finds"
import { createFoesView } from "./foes"
import { createGeeseView } from "./geese"
import { paintAhead } from "./glass/part"
import { sendNext } from "./glass/uploads"
import { castleLight } from "./glass/nightfall"
import { createFurnitureView } from "./furniture"
import { createHeroView } from "./hero"
import { createHud } from "./hud"
import { createLaundryView } from "./laundry"
import { createLeavesView } from "./leaves"
import { INK } from "./look"
import type { Hands } from "./pages/page"
import { createRoomView } from "./room"
import { createRoomName } from "./roomName"
import { createScreens } from "./screens"
import { createTradeView } from "./seller"
import { createShotsView } from "./shots"
import { STAGE_HEIGHT, STAGE_WIDTH, type Stage } from "./stage"
import { createStandsView } from "./stands"
import { createStory } from "./story"
import { createThingsView } from "./things"

/** A run begins after so many seconds, even if its first room can't be painted. */
const MOST_WAIT = 6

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
  const camera = createCamera()
  const room = createRoomView()
  const laundry = createLaundryView()
  const leaves = createLeavesView()
  const furniture = createFurnitureView()
  const things = createThingsView()
  const roomName = createRoomName()
  const trade = createTradeView(hands)
  const finds = createFindsView()
  const flashes = createFlashes(hands.comfort)
  const foes = createFoesView(flashes)
  const geese = createGeeseView()
  const hero = createHeroView()
  const stands = createStandsView()
  const effects = createEffects(hands.comfort, flashes)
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
      laundry.view,
      furniture.view,
      roomName.view,
      leaves.view,
      stands.view,
      things.view,
      trade.view,
      effects.behind,
      finds.back,
      foes.view,
      geese.view,
      shots.view,
      hero.view,
      finds.front,
      furniture.front,
      effects.front,
    ],
  })
  const edge = new Container({
    children: [hud.view, story.view],
  })
  const run = new Container({ children: [world, veil, room.note, edge] })
  root.addChild(run, screens.view)

  /** For how long the screen has been seen, in seconds. */
  let seenFor = 0
  const isWaiting = (screen: Screen) =>
    screen.name === "run" &&
    screen.run.step === 0 &&
    !(seen === "run" && seenFor >= MOST_WAIT) &&
    !room.isReady(screen.run)
  let seen: Screen["name"] | null = null

  return {
    isWaiting,
    step(screen) {
      if (screen.name !== "run" || screen.isPaused) return
      const { run: now } = screen
      if (now.step <= 1) veil.alpha = 1
      veil.alpha = veil.alpha < 0.02 ? 0 : veil.alpha * VEIL_FADE
      camera.step(now)
      // When the hero falls, only its own glass still glows.
      const light = Math.round(255 * (0.1 + 0.9 * castleLight(now)))
      for (const { view } of [
        furniture,
        { view: furniture.front },
        leaves,
        things,
        foes,
      ]) {
        view.tint = light * 0x10101
      }
      furniture.step(now)
      flashes.step()
      room.step(now, furniture.lights())
      roomName.step(now)
      laundry.step(now)
      trade.step(now)
      foes.step(now)
      geese.step(now)
      hero.step(now)
      effects.step(now, camera.at(1))
      hud.step(now, camera.at(1))
      story.step(now)
    },
    draw(game, alpha) {
      const { screen } = game
      // The title's own window is what everybody waits for first.
      if (screen.name !== seen && screens.isPainted(screen)) {
        seen = screen.name
        seenFor = 0
        const next = screen.name === "run" ? screen.run : game.foresee()
        if (next) {
          room.prepare(next)
          furniture.prepare(next)
        }
      }
      room.load()
      sendNext(app.renderer)
      paintAhead(app.renderer)
      // After a long wait, it goes on from where it was.
      const seconds = Math.min(0.25, app.ticker.elapsedMS / 1000)
      seenFor += seconds
      const isEnding = screen.name === "summary" && !screens.isCovering()
      const stays = isWaiting(screen)
      run.visible = (screen.name === "run" && !stays) || isEnding
      if (screen.name === "run" && !screen.isPaused) {
        const { x, y } = effects.shake()
        // On whole pixels of the screen, or the glass would shimmer as it goes by.
        const pixels = root.scale.x * app.renderer.resolution
        const whole = (value: number) => Math.round(value * pixels) / pixels
        const at = camera.at(alpha)
        const seen = { x: whole(at.x), y: whole(at.y) }
        const from = room.draw(screen.run, alpha, seen)
        world.position.set(from.x + x, from.y + y)
        world.scale.set(from.scale)
        roomName.draw(world)
        furniture.draw(screen.run, alpha)
        laundry.draw()
        leaves.draw(screen.run, alpha)
        stands.draw(screen.run, alpha)
        things.draw(screen.run, alpha)
        trade.draw(screen.run, alpha)
        finds.draw(screen.run, alpha)
        foes.draw(screen.run, alpha)
        geese.draw(alpha)
        shots.draw(screen.run, alpha)
        hero.draw(screen.run, alpha)
        effects.draw(alpha)
        hud.draw(game, seconds, seen)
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
