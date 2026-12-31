import { foesNear, heroMiddle, mightOf } from "@/src/sim/finds/harm"
import { WHOLE } from "@/src/sim/gear"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import type { Power } from "./power"
import { tellPower } from "./tell"

/** So many coins are kept ready, and no more. */
export const MOST_READY = 12
/** They stay in the hand while nobody is as near as this. */
const THROWN_WITHIN = 620
const COIN_PART = 0.65
const COIN_SIZE = 34
const COIN_SPEED = 21
const COIN_UP = 3
const COIN_STEPS = 60
/** One after the other, so that each is seen. */
const COIN_REST = 7

/** Throws a coin at the next foe, if one is near enough. */
const throwOne = (run: Run): boolean => {
  const from = heroMiddle(run)
  const [foe] = foesNear(run, from, THROWN_WITHIN)
  if (!foe) return false
  launch(run, {
    look: "penny",
    isFriendly: true,
    size: COIN_SIZE,
    damage: mightOf(run) * COIN_PART,
    gravity: 0,
    ...from,
    vx: (foe.x < from.x ? -1 : 1) * COIN_SPEED,
    vy: -COIN_UP,
    lasts: COIN_STEPS,
    seeks: true,
  })
  tellPower(run, "lastFair", "throw", from)
  return true
}

export const lastFair: Power = {
  step(run) {
    const { powers } = run.gear
    powers.coinRest = Math.max(0, powers.coinRest - 1)
    if (powers.coins === 0 || powers.coinRest > 0 || !throwOne(run)) return
    powers.coins -= 1
    powers.coinRest = COIN_REST
  },
  hear(run, count) {
    const { powers } = run.gear
    const had = run.events.filter(({ type }) => type === "coin").length
    powers.coins = Math.min(MOST_READY, powers.coins + had)
    if (count >= WHOLE && powers.hasStruck) throwOne(run)
  },
}
