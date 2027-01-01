import { cosOf, sinOf } from "@/src/sim/angles"
import { isStoneAt } from "@/src/sim/grid"
import { dropGold } from "@/src/sim/loot"
import type { Run } from "@/src/sim/state"
import type { Find, Thing } from "./find"
import {
  floorUnder,
  foesNear,
  helpOf,
  hit,
  isRested,
  putThing,
  rest,
  tell,
} from "./harm"

const NAME = "unclesSavings"
/** With this much gold it is half as heavy as it can get. */
const HALF_FULL = 400
const SIZE = { least: 17, more: 36 }
const FORCE = { least: 0.25, more: 3 }

/** It is dragged by a string of this length, and pulled in softly. */
const STRING = 116
const PULL = 0.25
const FALLS = 15

/** It flies over the head for so long, and comes down so far ahead. */
export const SLAM_STEPS = 24
const AHEAD = 190
const OVER = 190
const RESTS = 54
/** It is picked up before it is thrown over. */
const LIFT_STEPS = 7

/** A wound costs this part of it, and the coins roll so much farther than others. */
const SPILLS = 1 / 3
const ROLLS = 3.2

const heftOf = ({ gold }: Run) => gold / (gold + HALF_FULL)

/** How large the purse is, from its middle: as far as it hits. */
export const savingsSize = (run: Run): number =>
  SIZE.least + SIZE.more * heftOf(run)

const drag = (run: Run, purse: Thing) => {
  const { hero } = run
  const size = purse.reach
  const floor = floorUnder(run.rooms[run.at].grid, purse.x, purse.y)
  purse.y += FALLS
  if (floor !== null) purse.y = Math.min(purse.y, floor - size)
  const [x, y] = [hero.x - purse.x, hero.y - hero.height * 0.4 - purse.y]
  const far = Math.hypot(x, y)
  if (far <= STRING) return
  const pull = ((far - STRING) / far) * PULL
  purse.x += x * pull
  purse.y += y * pull
}

const slam = (run: Run, purse: Thing, since: number) => {
  const { hero } = run
  const steps = purse.age - since
  const part = Math.min(1, steps / SLAM_STEPS)
  // It hangs back, and gets faster.
  const turn = part ** 1.7 * Math.PI
  const toX = hero.x - purse.facing * cosOf(turn) * AHEAD
  const toY = hero.y - purse.reach - sinOf(turn) * OVER
  const near = Math.min(1, steps / LIFT_STEPS)
  purse.y += (toY - purse.y) * near
  const x = purse.x + (toX - purse.x) * near
  const { grid } = run.rooms[run.at]
  if (!isStoneAt(grid, x + purse.facing * purse.reach, purse.y)) purse.x = x
  const damage = helpOf(run) * (FORCE.least + FORCE.more * heftOf(run))
  if (part > 0.4) {
    for (const foe of foesNear(run, purse, purse.reach)) {
      if (purse.struck.includes(foe.id)) continue
      purse.struck.push(foe.id)
      hit(run, foe, damage, hero.x)
    }
  }
  if (part < 1) return
  purse.since = null
  tell(run, NAME, { x: purse.x, y: purse.y + purse.reach }, purse.reach)
}

export const unclesSavings: Find = {
  name: "The Treasurer's Savings",
  line: "He never trusted banks, or pockets, or you.",
  does: "Your swings slam your purse on enemies.",
  more: "More gold, more damage. Get hurt: a third spills.",
  theme: "helpers",
  step(run) {
    if (run.finds.things.some(({ find }) => find === NAME)) return
    const { hero } = run
    putThing(run, {
      find: NAME,
      x: hero.x - hero.facing * 40,
      y: hero.y - savingsSize(run),
      lasts: Infinity,
    })
  },
  on: {
    swing(run, { direction }) {
      const purse = run.finds.things.find(({ find }) => find === NAME)
      if (!purse || run.gold === 0 || !isRested(run, NAME)) return
      rest(run, NAME, RESTS)
      Object.assign(purse, { since: purse.age, facing: direction, struck: [] })
      // It is only heard.
      tell(run, NAME, purse, 0)
    },
    heroHurt(run, { damage }) {
      if (run.ending || damage === 0) return
      const { loot } = run.rooms[run.at]
      const before = loot.length
      dropGold(run, SPILLS)
      for (const coin of loot.slice(before)) coin.vx *= ROLLS
      if (loot.length > before) tell(run, NAME, run.hero, 1)
    },
  },
  move(run, purse) {
    purse.reach = savingsSize(run)
    if (purse.since === null) drag(run, purse)
    else slam(run, purse, purse.since)
  },
}
