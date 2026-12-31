import { Container, Graphics } from "pixi.js"
import type { Game, Screen } from "@/src/session/game"
import type { Run } from "@/src/sim/state"
import { createPlate } from "./champions/plate"
import { createCamera } from "./camera"
import { edgeLight } from "./castle"
import { createConjuredView } from "./conjured"
import { createCursor } from "./cursor"
import { createEffects } from "./effects"
import { createFlashes } from "./flashes"
import { createFindsView } from "./finds"
import { createFoesView } from "./foes"
import { createGeeseView } from "./geese"
import { paintAhead } from "./glass/part"
import { castleLight } from "./glass/nightfall"
import { createFurnitureView } from "./furniture"
import { createGiftsView } from "./gifts"
import { createHeroView } from "./hero"
import { createHud } from "./hud"
import { createLaundryView } from "./laundry"
import { createLeavesView } from "./leaves"
import { createLessonsView } from "./lessons"
import { createLecternsView } from "./lecterns"
import { INK } from "./look"
import type { Hands } from "./pages/page"
import { createQuirksView } from "./quirks/view"
import { createRoomView } from "./room"
import { createRoomName } from "./roomName"
import { createScreens } from "./screens"
import { createTradeView } from "./seller"
import { createShotsView } from "./shots"
import { createSiegeView } from "./siege"
import { STAGE_HEIGHT, STAGE_WIDTH, type Stage } from "./stage"
import { createStandsView } from "./stands"
import { createStory } from "./story"
import { createSweepView } from "./sweep"
import { createThingsView } from "./things"
import { createTrapsView } from "./traps"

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
  const camera = createCamera()
  const room = createRoomView()
  const laundry = createLaundryView()
  const lessons = createLessonsView(hands.device)
  const leaves = createLeavesView()
  const traps = createTrapsView()
  const furniture = createFurnitureView(hands.comfort)
  const siege = createSiegeView()
  const things = createThingsView()
  const roomName = createRoomName()
  const trade = createTradeView(hands)
  const finds = createFindsView()
  const flashes = createFlashes(hands.comfort)
  const foes = createFoesView(flashes)
  const geese = createGeeseView()
  const quirks = createQuirksView(hands.comfort, flashes)
  const stands = createStandsView()
  const effects = createEffects(hands.comfort, flashes)
  const hero = createHeroView(effects.sparks)
  const sweep = createSweepView(hero.view)
  const plate = createPlate()
  const hud = createHud(hands, hero.gauge)
  const story = createStory()
  const screens = createScreens(hands)
  const gifts = createGiftsView(screens.atlas)
  const showCursor = createCursor(app)
  /** It covers the first room of a run for a moment. */
  const veil = new Graphics().rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT).fill(INK)
  veil.alpha = 0
  /** The corner of what is seen of the room now. */
  let seen = { x: 0, y: 0 }

  /** From the back to the front. In this order they step, and are drawn. */
  const layers: readonly Layer[] = [
    { view: room.view },
    lessons,
    laundry,
    { view: furniture.view, draw: furniture.draw },
    { view: traps.view, draw: traps.draw },
    { ...roomName, draw: () => roomName.draw(world) },
    leaves,
    siege,
    stands,
    things,
    { view: hero.far },
    createLecternsView(),
    trade,
    { view: effects.behind },
    { view: finds.back, draw: finds.draw },
    { view: quirks.behind },
    foes,
    createConjuredView(),
    { ...geese, draw: (_run, alpha) => geese.draw(alpha) },
    shots,
    hero,
    sweep,
    gifts,
    { view: finds.front },
    {
      view: quirks.before,
      step: quirks.step,
      draw: (now, alpha) => quirks.draw(now, alpha, hero.spots(), seen),
    },
    { view: furniture.front },
    { view: traps.front },
    {
      view: effects.front,
      step: (now) => effects.step(now, camera.at(1)),
      draw: (_run, alpha) => effects.draw(alpha),
    },
  ]
  const world = new Container({ children: layers.map(({ view }) => view) })
  const edge = new Container({
    children: [hud.view, plate.view, siege.banner, story.view],
  })
  const run = new Container({ children: [world, veil, room.note, edge] })
  root.addChild(run, screens.view)

  return {
    step(screen) {
      if (screen.name === "opening") room.prepare(screen.next)
      if (screen.name !== "run" || screen.isPaused) return
      const { run: now } = screen
      gifts.bring(now, screen.bought)
      if (now.step <= 1) veil.alpha = 1
      veil.alpha = veil.alpha < 0.02 ? 0 : veil.alpha * VEIL_FADE
      camera.step(now)
      // When the hero falls, only its own glass still glows.
      const light = Math.round(255 * (0.1 + 0.9 * castleLight(now)))
      for (const { view } of [
        lessons,
        furniture,
        { view: furniture.front },
        traps,
        { view: traps.front },
        leaves,
        siege,
        things,
        foes,
        { view: quirks.behind },
        { view: quirks.before },
      ]) {
        view.tint = light * 0x10101
      }
      // The room is lit by what stands in it.
      furniture.step(now)
      traps.step(now, roomName.isShown())
      flashes.step()
      room.step(now, [...furniture.lights(), ...traps.lights()])
      for (const { step } of layers) step?.(now)
      plate.step(now)
      hud.step(now, camera.at(1))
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
        // On whole pixels of the screen, or the glass would shimmer as it goes by.
        const pixels = root.scale.x * app.renderer.resolution
        const whole = (value: number) => Math.round(value * pixels) / pixels
        const at = camera.at(alpha)
        seen = { x: whole(at.x), y: whole(at.y) }
        const from = room.draw(screen.run, alpha, seen)
        world.position.set(from.x + x, from.y + y)
        world.scale.set(from.scale)
        for (const { draw } of layers) draw?.(screen.run, alpha)
        hud.draw(game, seconds, seen)
        plate.draw()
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
