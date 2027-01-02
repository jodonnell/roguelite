import { percent } from "@/src/draw/upgrades/percent"
import { Container, Graphics } from "pixi.js"
import { atHand } from "@/src/sim/atHand"
import type { Legacy } from "@/src/sim/legacy"
import { RINGS, ringsOf, wayHomeIn } from "@/src/sim/homeward"
import type { Run } from "@/src/sim/state"
import { createKeyWords } from "./keyWords"
import { INK } from "./look"
import type { Hands } from "./pages/page"
import { turns } from "./turns"

/*
 * What is said at a way home: the key, and what comes along. Until somebody of the
 * family has taken one, it says too what else would become of all that.
 */

/** From the foot of the basket up to the words, which are over its knot. */
const OVER = 326
const HIGHEST = 74
const RING_APART = 38
/** From the words down to them. */
const RINGS_BELOW = 6
const teaches = ({ stats, gear: { prints } }: Run) => {
  const share = percent(stats.homeShare)
  return prints.length > 0
    ? `Go home now, and you keep it all. If you die, you keep ${share} of the gold, and no blueprint.`
    : `Go home now, and you keep it all. If you die, you keep only ${share}.`
}
const STAYS = "Stay in it for four rings. A hit stops it."

/** What the hero would take home, in few words. */
const offerOf = ({ gold, gear: { prints } }: Run) => {
  const { length } = prints
  const sheets = length > 1 ? `${length} blueprints` : "the blueprint"
  const all = [
    ...(gold > 0 ? [`${gold} gold`] : []),
    ...(length > 0 ? [sheets] : []),
  ]
  return all.length > 0 ? `Go home with ${all.join(" and ")}` : "Go home"
}

export const createHomewardWords = (hands: Hands) => {
  const words = createKeyWords(hands)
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
    view: new Container({ children: [words.view, rings] }),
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
      const by = wayHomeIn(run)
      const more = isNew ? adds : ""
      words.step(
        run,
        isShown && by ? { key: says, more, by, over: OVER } : null,
      )
    },
  }
}
