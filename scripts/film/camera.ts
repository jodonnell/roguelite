import { zoomIn } from "@/src/draw/camera"
import { chooseClearWay } from "@/src/draw/clear"
import { lacksGlass, paintAhead } from "@/src/draw/glass/part"
import { createStage } from "@/src/draw/stage"
import { createView } from "@/src/draw/view"
import { NO_BUTTONS } from "@/src/session/buttons"
import { nearIn } from "@/src/session/near"
import { chooseOomph, oomphIn } from "@/src/session/oomph"
import { createHands } from "../sheets/hands"
import type { Scene } from "./stage"

/*
 * Plays a scene of the real game, one step at a time, and hands over a picture of each.
 * Whatever is thrown by chance is the same each time, so that two films of a scene can be
 * laid side by side.
 */

const PAINT_MS = 60_000
const SETTLE_MS = 1500
/** For so many frames the page between two parts is seen. */
const PAGE_FRAMES = 150

const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms))

const throwTheSame = () => {
  let seed = 7
  Math.random = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

localStorage.setItem("glass", "full")
const query = new URLSearchParams(location.search)
chooseClearWay(query.get("foes"))
chooseOomph(oomphIn(new URLSearchParams(`debug&${query}`)))
zoomIn(Number(query.get("zoom") ?? 1.2))
const near = nearIn(new URLSearchParams(`debug&${query}`))
const rulesNear = nearIn(
  new URLSearchParams(`debug&near=${query.get("rules") ?? query.get("near")}`),
)
const stage = await createStage()
const { app } = stage
app.ticker.stop()
const hands = createHands()
const view = createView(stage, hands, true)
/** So many steps go by between two pictures, and what moves by the clock knows it. */
let apart = 1
Object.defineProperty(app.ticker, "elapsedMS", {
  get: () => (apart * 1000) / 60,
})

export const film = async (scene: Scene, isCalm: boolean) => {
  if (isCalm) {
    hands.comfort.choose("shake", 2)
    hands.comfort.choose("flashes", 1)
  }
  const {
    game,
    step,
    steps,
    skips = 0,
    paints = 0,
    before,
    isFirst = false,
    hasThorns = false,
  } = scene
  hands.comfort.choose("danger", Number(hasThorns))
  const draw = () => {
    view.draw(game, 1)
    app.render()
  }
  const until = performance.now() + PAINT_MS
  const wait = async (isDone: () => boolean) => {
    while (!isDone() && performance.now() < until) {
      draw()
      await sleep(5)
    }
  }
  apart = 1
  performance.clearMarks("room painted")
  // Whatever is drawn has been stepped before, as in the game.
  view.step(game.screen)
  await wait(() => !view.isWaiting(game.screen))
  let at = 0
  let pageFrames = 0
  const goOn = () => {
    const { screen } = game
    // The same fight is seen from near and from far, if the rules are those of one of them.
    if (screen.name === "run") screen.run.near = rulesNear
    const isOnPage =
      screen.name === "run" &&
      screen.run.began > 0 &&
      screen.run.step === screen.run.began
    // The page between two parts goes by the clock, which knows nothing of the film.
    if (isOnPage && (pageFrames < PAGE_FRAMES || view.isWaiting(screen))) {
      pageFrames += 1
      return
    }
    step(NO_BUTTONS, at)
    if (game.screen.name === "run") game.screen.run.near = near
    view.step(game.screen)
    at += 1
  }
  if (game.screen.name === "run") {
    // It is no longer dark, as it is in the first steps of an heir.
    if (!isFirst) game.screen.run.step = 60
    goOn()
    const { run } = game.screen
    const { events } = run
    // The rules stand still, and what draws them goes on until all is painted.
    run.events = []
    const isPainted = () => {
      view.step(game.screen)
      return performance.getEntriesByName("room painted").length > 0
    }
    await wait(isPainted)
    run.events = events
  }
  const settled = performance.now() + Math.max(SETTLE_MS, paints)
  await wait(() => performance.now() > settled)
  throwTheSame()
  for (let i = 0; i < skips; i += 1) {
    goOn()
    if (i % 10 === 0) draw()
  }
  before?.()
  at = 0
  return {
    steps,
    app,
    game,
    draw,
    /** Draws until all that is seen is painted, however busy the computer is. */
    settle: async () => {
      const late = performance.now() + PAINT_MS
      draw()
      while (lacksGlass()) {
        if (performance.now() > late) throw new Error("It is never painted")
        // To paint is quick, and to draw without a graphics card isn't.
        while (lacksGlass() && performance.now() < late) {
          paintAhead(app.renderer, "page")
          await sleep(1)
        }
        draw()
      }
    },
    /** Nothing shakes from here on, so the same step can be drawn twice. */
    holdStill: () => hands.comfort.choose("shake", 2),
    /** Goes on without a picture. */
    goOn: (count: number) => {
      for (let i = 0; i < count; i += 1) goOn()
      apart = count
    },
    next: (count: number) => {
      for (let i = 0; i < count; i += 1) goOn()
      apart = count
      draw()
      return app.canvas.toDataURL("image/jpeg", 0.92)
    },
  }
}
