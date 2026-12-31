import { nip } from "@/src/sim/finds/harm"
import { hurtHero } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { boxesOf } from "@/src/sim/stepFoes"
import type { Candle } from "./candle"
import { tellOf } from "./candles"

/** From here on the floor glows, and then it burns. */
export const WARM_FROM = 50
export const BURNS_AT = 125
/** It cools so much faster than it gets hot. */
const COOLS = 3
/** Who goes no farther than this in a step stands still. */
const STILL = 0.6
const DAMAGE = 12
const FOES_DAMAGE = 8
export const FLAME_REACH = 74
const FLAME_HEIGHT = 90

const burn = (run: Run) => {
  const { x, y } = run.hero
  tellOf(run, "hotFoot", "burns", { x, y }, FLAME_REACH)
  for (const foe of run.rooms[run.at].foes) {
    const isIn = boxesOf(foe).some(
      ({ left, right, top, bottom }) =>
        left < x + FLAME_REACH &&
        right > x - FLAME_REACH &&
        bottom > y - FLAME_HEIGHT &&
        top < y,
    )
    if (isIn) nip(run, foe, FOES_DAMAGE, x)
  }
  hurtHero(run, DAMAGE, x + run.hero.facing)
}

export const hotFoot: Candle = {
  name: "The Hot Foot",
  rule: "While there are foes, the floor burns under whoever stands still on it.",
  riches: 0.2,
  flame: "#ffd45a",
  step(run) {
    const { candles, hero, rooms, at, ending } = run
    const isStill =
      hero.isGrounded &&
      Math.abs(hero.x - hero.wasX) < STILL &&
      rooms[at].foes.length > 0
    if (candles.at !== at || ending) candles.heat = 0
    else if (isStill) candles.heat += 1
    else candles.heat = Math.max(0, candles.heat - COOLS)
    if (candles.heat === WARM_FROM) tellOf(run, "hotFoot", "glows", hero)
    if (candles.heat < BURNS_AT) return
    candles.heat = 0
    burn(run)
  },
}
