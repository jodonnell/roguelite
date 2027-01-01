import { percent } from "@/src/draw/upgrades/percent"
import { Container, Graphics } from "pixi.js"
import { atHand } from "@/src/sim/atHand"
import { CELL } from "@/src/sim/grid"
import type { Legacy } from "@/src/sim/legacy"
import { RINGS, ringsOf, wayHomeIn } from "@/src/sim/homeward"
import type { Run } from "@/src/sim/state"
import { INK } from "./look"
import { createHints } from "./pages/keys"
import type { Hands } from "./pages/page"
import { say } from "./pages/text"
import { turns } from "./turns"

/*
 * What is said at a way home: the key, and what comes along. Until somebody of the
 * family has taken one, it says too what else would become of all that.
 */

/** From the foot of the basket up to the words, which are over its knot. */
const OVER = 326
const HIGHEST = 74
const RING_APART = 38
/** Beside a wall they move over, to stay in the picture. */
const FROM_WALL = 24
/** From the words down to them. */
const RINGS_BELOW = 6
const teaches = ({ stats }: Run) =>
  `All of it gets home. If you fall, only ${percent(stats.homeShare)}.`
const STAYS = "Stay in it until the fourth ring. A hit would end it."

/** What the hero would take home, in few words. */
const offerOf = ({ gold }: Run) =>
  gold > 0 ? `Go home with ${gold} gold` : "Go home"

export const createHomewardWords = (hands: Hands) => {
  const hint = createHints(0, 0, 32)
  const more = say("", 0, 48, { size: 29 })
  /** Or the rope would run through the words. */
  const strip = new Graphics()
  const view = new Container({ children: [strip, hint.view, more], alpha: 0 })
  let laid = ""
  let half = 0
  /** Lays the strip under what is seen of the words. */
  const lay = () => {
    const seen = [hint.view, more].filter(({ visible }) => visible)
    const wide = Math.max(...seen.map(({ width }) => width)) + 44
    const top = hint.view.visible ? -30 : 24
    const bottom = more.visible ? 72 : 28
    const now = [wide, top, bottom].join()
    half = wide / 2
    if (now === laid) return
    laid = now
    strip.clear().roundRect(-wide / 2, top, wide, bottom - top, 14)
    strip.fill({ color: INK, alpha: 0.72 })
  }
  /** One pane for each ring. They light up one after the other. */
  const rings = new Graphics()
  let lit = -1
  const drawRings = (count: number) => {
    if (count === lit) return
    lit = count
    rings.clear()
    for (let i = 0; i < RINGS; i += 1) {
      const x = (i - (RINGS - 1) / 2) * RING_APART
      rings.poly([x, -17, x + 15, 0, x, 17, x - 15, 0])
      rings.fill(i < count ? "#ffd45e" : "#4a4870")
      rings.stroke({ color: INK, width: 5, join: "round" })
    }
  }
  /** Whether nobody of the family has ever come home so. */
  let isNew = true
  return {
    view: new Container({ children: [view, rings] }),
    know({ family }: Pick<Legacy, "family">) {
      isNew = !family.some(({ cameHome }) => cameHome)
    },
    step(run: Run) {
      const near = atHand(run).basket
      const { ride } = run.homeward
      const on = ride && wayHomeIn(run)
      rings.visible = !!on
      if (on) {
        drawRings(ringsOf(run))
        rings.position.set(on.x, Math.max(HIGHEST, on.y - OVER) + RINGS_BELOW)
      }
      const isFree = !run.folk.talk && !run.finds.offer && !run.ending
      const offers = near && isFree && run.hero.move === "free"
      const says = offers ? offerOf(run) : ""
      const adds = ride ? STAYS : teaches(run)
      const isWanted = offers || (ride && isNew)
      const isShown =
        isWanted &&
        turns.ask("homeward", "hint", isNew ? `${says} ${adds}` : says)
      if (isShown) {
        const basket = wayHomeIn(run)
        hint.view.visible = !!offers
        if (offers) hint.draw([["take", says]], hands.device())
        more.visible = isNew
        more.text = adds
        lay()
        if (basket) {
          const { grid } = run.rooms[run.at]
          const last = grid[0].length * CELL - half - FROM_WALL
          view.x = Math.max(half + FROM_WALL, Math.min(last, basket.x))
          view.y = Math.max(HIGHEST, basket.y - OVER)
        }
      }
      const { alpha } = view
      view.alpha = Math.max(0, Math.min(1, alpha + (isShown ? 0.12 : -0.2)))
      view.visible = view.alpha > 0
    },
  }
}
