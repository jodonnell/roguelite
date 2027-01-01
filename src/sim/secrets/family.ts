import { foesNear, heroMiddle, hit, mightOf } from "@/src/sim/finds/harm"
import type { Run } from "@/src/sim/state"
import { isWhole } from "./window"

/*
 * What the great window is for. Once it is whole, the family can come in by it again: when
 * a ringer falls, all who went before come running through the room.
 */

/** They come once in each run, from the left, one after the other. */
export const RELATIVES = 5
const FIRST_AT = 40
const EACH_AFTER = 13
export const FAMILY_STEPS = 170
/** What the ringer gets up with, as a part of its health. */
const WELL = 0.5
const SAFE_STEPS = 210
/** How far around the ringer they strike, and how many plain blows each is worth. */
const REACH = 1000
const BLOWS = 3

/** The step in which each of them strikes. */
export const strikesAt = (relative: number) => FIRST_AT + relative * EACH_AFTER

const comeIn = (run: Run) => {
  const { hero, stats } = run
  run.ending = null
  run.endingSteps = 0
  run.secrets.family = 0
  hero.health = Math.ceil(stats.health * WELL)
  hero.safeSteps = Math.max(hero.safeSteps, SAFE_STEPS)
  const { x, y } = heroMiddle(run)
  run.events.push({
    type: "secret",
    what: "family",
    secret: null,
    pane: 0,
    x,
    y,
  })
}

const strike = (run: Run) => {
  const middle = heroMiddle(run)
  run.events.push({
    type: "secret",
    what: "strikes",
    secret: null,
    pane: 0,
    ...middle,
  })
  for (const foe of foesNear(run, middle, REACH)) {
    // From behind them, so that they are thrown the way that the family runs.
    hit(run, foe, mightOf(run) * BLOWS, foe.x - 1)
  }
}

export const stepFamily = (run: Run) => {
  const { secrets } = run
  if (secrets.family === null) {
    if (run.ending === "fallen" && isWhole(run.panes)) comeIn(run)
    return
  }
  secrets.family += 1
  if (run.ending) return
  for (let i = 0; i < RELATIVES; i += 1) {
    if (secrets.family === strikesAt(i)) strike(run)
  }
}
