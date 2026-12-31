import { type Box, moveBody } from "@/src/sim/body"
import { isAtTrick } from "@/src/sim/champions/champion"
import { type Foe, foeWith } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import {
  awayFrom,
  become,
  conjure,
  type Conjured,
  foesHere,
  foesInSight,
  isFree,
  isMet,
  isSteady,
  type Spell,
  tell,
  worthOf,
} from "./spell"

/** How large they are at first. Only walls mind that, and not what they grow to. */
const TEETH = { width: 56, height: 44 }
const AHEAD = 105
const REACH = 900
/** They chatter for a moment before they are off. */
export const WINDING_STEPS = 26
export const LEAP_STEPS = 19
const LEAP_HIGH = 96
/** So long they hang on. */
export const BITE_STEPS = 9
const BITES = 7
/** With each bite they are larger by this part of what they were at first. */
const GROWS = 0.24
/** The last bite takes in all that is there, and they swallow. */
export const FULL_STEPS = 34
/** For so long they look for somebody. */
const BORED_AFTER = 240
/** What each bite takes, in plain blows, and the last one. */
const BITE = 0.5
const LAST_BITE = 2
const YELP_UP = 13
const YELP_STEPS = 24
const GRAVITY = 1.1
const HOP_UP = 9
const HOP_ASIDE = 4

const highAt = (age: number) => {
  const part = Math.min(1, age / LEAP_STEPS)
  return LEAP_HIGH * 4 * part * (1 - part)
}

/** All that is between them now. */
const mouthOf = ({ x, y, reach }: Conjured): Box => ({
  left: x - (TEETH.width * reach) / 2,
  right: x + (TEETH.width * reach) / 2,
  top: y - TEETH.height * reach,
  bottom: y,
})

/** Whoever was bitten the least, and of those the nearest. */
const nextFor = (run: Run, teeth: Conjured): Foe | undefined => {
  const { struck } = teeth
  const bitesOf = ({ id }: Foe) => struck.filter((one) => one === id).length
  // Nobody is bitten twice in a row, unless there is nobody else.
  const rankOf = (foe: Foe) =>
    bitesOf(foe) + (foe.id === struck.at(-1) ? BITES : 0)
  return foesInSight(run, teeth, REACH).toSorted(
    (a, b) => rankOf(a) - rankOf(b),
  )[0]
}

const goOn = (run: Run, teeth: Conjured) => {
  const next = nextFor(run, teeth)
  teeth.foe = next?.id ?? null
  become(teeth, next ? "leap" : "loose")
}

const yelp = (foe: Foe) => {
  if (isSteady(foe) || isAtTrick(foe)) return
  foe.vy = -YELP_UP
  foe.stunSteps = Math.max(foe.stunSteps, YELP_STEPS)
}

const bite = (run: Run, teeth: Conjured, foe: Foe) => {
  teeth.count += 1
  teeth.reach = 1 + teeth.count * GROWS
  teeth.struck.push(foe.id)
  const isLast = teeth.count === BITES
  become(teeth, isLast ? "full" : "bite")
  tell(run, teeth, isLast ? "struck" : "worked")
  const mouth = mouthOf(teeth)
  const bitten = isLast
    ? foesHere(run).filter((one) => one === foe || isMet(one, mouth))
    : [foe]
  for (const one of bitten) {
    const damage = teeth.might * (isLast ? LAST_BITE : BITE)
    hurtFoe(run, one, damage, awayFrom(teeth.x, one.x))
    yelp(one)
  }
}

/** Through the air to whoever is next, wherever that goes meanwhile. */
const leap = (run: Run, teeth: Conjured) => {
  const foe = foeWith(run, teeth.foe)
  if (!foe) {
    goOn(run, teeth)
    return
  }
  const left = Math.max(1, LEAP_STEPS - teeth.age + 1)
  const from = teeth.y + highAt(teeth.age - 1)
  const x = teeth.x + (foe.x - teeth.x) / left
  teeth.facing = foe.x < teeth.x ? -1 : 1
  teeth.y = from + (foe.y - from) / left - highAt(teeth.age)
  teeth.x = x
  if (teeth.age >= LEAP_STEPS) bite(run, teeth, foe)
}

/** They hop about, and gnash at nothing. */
const hop = (run: Run, teeth: Conjured): boolean => {
  const { grid } = run.rooms[run.at]
  teeth.vy += GRAVITY
  if (moveBody(teeth, grid).hitWall) teeth.facing = teeth.facing > 0 ? -1 : 1
  if (teeth.isGrounded) teeth.vy = -HOP_UP
  teeth.vx = teeth.facing * HOP_ASIDE
  return teeth.y - TEETH.height < grid.length * CELL
}

export const secondBestTeeth: Spell = {
  name: "The Second-Best Teeth",
  blurb: "Let some teeth loose. They bite enemies, and grow with each bite.",
  cost: 160,
  aims: (run) => worthOf(foesInSight(run, run.hero, REACH)),
  cast(run) {
    const { x, y, facing } = run.hero
    const { grid } = run.rooms[run.at]
    const ahead = x + facing * AHEAD
    const box = {
      left: ahead - TEETH.width / 2,
      right: ahead + TEETH.width / 2,
      top: y - TEETH.height,
      bottom: y,
    }
    conjure(run, {
      spell: "secondBestTeeth",
      look: "wound",
      x: isFree(grid, box) ? ahead : x,
      y,
      ...TEETH,
      reach: 1,
    })
    return true
  },
  step(run, thing) {
    switch (thing.look) {
      case "wound":
        thing.vy += GRAVITY
        moveBody(thing, run.rooms[run.at].grid)
        if (thing.age < WINDING_STEPS) return true
        tell(run, thing, "came")
        goOn(run, thing)
        return true
      case "leap":
        leap(run, thing)
        return true
      case "bite": {
        const foe = foeWith(run, thing.foe)
        if (foe) Object.assign(thing, { x: foe.x, y: foe.y })
        if (thing.age >= BITE_STEPS) goOn(run, thing)
        return true
      }
      case "loose":
        if (nextFor(run, thing)) goOn(run, thing)
        else if (thing.age < BORED_AFTER) return hop(run, thing)
        else {
          tell(run, thing, "ended")
          return false
        }
        return true
      default:
        if (thing.age < FULL_STEPS) return true
        tell(run, thing, "ended")
        return false
    }
  },
}
