import { type Box, type Direction, overlaps } from "@/src/sim/body"
import { CELL, ceilingAbove } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { spillCake } from "@/src/sim/loot"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import type { Foe, Part } from "./foe"
import {
  antic,
  type Heir,
  setWill,
  type Thing,
  type ThingName,
  willOf,
} from "./notarantulaWill"

/*
 * What is left to somebody, and how it gets there: the bath falls, the carpet rolls, the
 * silver flies, the cat leaps, and tea is only tea.
 */

/** How long she reads it out, what she loses by it, and how long she holds on to it. */
export const LEFT: Readonly<
  Record<ThingName, Readonly<{ reads: number; costs: number; holds: number }>>
> = {
  bath: { reads: 68, costs: 62, holds: 120 },
  carpet: { reads: 58, costs: 48, holds: 100 },
  silver: { reads: 50, costs: 44, holds: 90 },
  cat: { reads: 56, costs: 24, holds: 176 },
  tea: { reads: 50, costs: 0, holds: 0 },
}
/** What is sent back does this much to her, and has her hold her head for so long. */
const BACK = { costs: 30, holds: 44 }

export const BATH = { width: 196, height: 128 }
/** It follows somebody until so long before it falls. */
const STOPS = 25
const FALLS = 17
const SPLASH = { steps: 9, half: 150, high: 48 }
const LIES = 96
const SLIDES = 19

export const CARPET = { size: 112 }
const ROLLS = 13.5
const ROLLS_BACK = 22
const PAST = 3.5 * CELL

const SPOON = { size: 40, damage: 30, gravity: 0.36, flies: 50 }
const SPOONS = [-330, -165, 0, 165, 330]
const SPOONS_APART = 3

export const CAT = { width: 104, height: 84 }
const CROUCHES = 34
const LEAPS = 28
const LEAPS_HIGH = 210
/** So far from the hero it comes in. */
const CAT_FAR = 460

const widthOf = ({ rooms, at }: Run) => rooms[at].grid[0].length * CELL
const within = (value: number, from: number, to: number) =>
  Math.max(from, Math.min(to, value))

const targetOf = (foe: Foe, run: Run, heir: Heir) =>
  heir === "lord" ? foe.x : run.hero.x

/** Where it is seen before it comes to this one. */
const waitsAt = (foe: Foe, run: Run, name: ThingName, heir: Heir) => {
  const wide = widthOf(run)
  const at = targetOf(foe, run, heir)
  const floor = foe.homeY
  // From behind her, so that it gets to her first if somebody sends it back.
  const side: Direction = foe.x < run.hero.x ? -1 : 1
  if (name === "bath")
    return { x: within(at, 170, wide - 170), y: floor - 720, way: side }
  if (name === "carpet") {
    const x = side < 0 ? CELL + 64 : wide - CELL - 64
    return { x, y: floor, way: -side as Direction }
  }
  if (name === "cat") {
    const aside = at + side * CAT_FAR
    const isIn = aside > 2 * CELL && aside < wide - 2 * CELL
    const from = isIn ? side : (-side as Direction)
    const x = within(at + from * CAT_FAR, 2 * CELL, wide - 2 * CELL)
    return { x, y: floor, way: -from as Direction }
  }
  return { x: foe.x, y: floor - foe.height - 90, way: -side as Direction }
}

export const callFor = (
  foe: Foe,
  run: Run,
  name: ThingName,
  heir: Heir,
): Thing => {
  const { x, y, way } = waitsAt(foe, run, name, heir)
  return {
    name,
    heir,
    x,
    y,
    wasX: x,
    wasY: y,
    phase: "warns",
    steps: 0,
    way,
    fromX: x,
    fromY: y,
    toX: targetOf(foe, run, heir),
    leaps: 0,
  }
}

const boxAt = ({ x, y }: Thing, wide: number, high: number): Box => ({
  left: x - wide / 2,
  right: x + wide / 2,
  top: y - high,
  bottom: y,
})

export const boxOfThing = (thing: Thing): Box => {
  if (thing.name === "bath") return boxAt(thing, BATH.width, BATH.height)
  if (thing.name === "cat") return boxAt(thing, CAT.width, CAT.height)
  return boxAt(thing, CARPET.size, CARPET.size)
}

/** Where a thing hurts the hero now. */
const harmOf = (thing: Thing): Box | null => {
  const { name, heir, phase, steps } = thing
  if (heir !== "hero") return null
  if (phase === "lies" && name === "bath" && steps < SPLASH.steps) {
    return boxAt(thing, SPLASH.half * 2, SPLASH.high)
  }
  if (phase !== "comes") return null
  if (name === "bath" || name === "carpet") return boxOfThing(thing)
  return name === "cat" && steps >= CROUCHES * Math.min(1, thing.leaps)
    ? boxOfThing(thing)
    : null
}

export const harmsIn = (foe: Foe): Part[] =>
  willOf(foe).things.flatMap((thing) => {
    const box = harmOf(thing)
    return box ? [{ box, hurts: true, isHard: true }] : []
  })

/** Which of them has the hero now, as she is asked for it afterwards. */
export const hitBy = (foe: Foe, box: Box): ThingName | undefined =>
  willOf(foe).things.find((thing) => {
    const harm = harmOf(thing)
    return harm && overlaps(harm, box)
  })?.name

/** Whether a blow sends it back to her. */
export const canSend = ({ name, heir, phase }: Thing) =>
  heir === "hero" &&
  ((name === "bath" && phase === "lies") ||
    (name === "carpet" && phase === "comes"))

export const sendThing = (foe: Foe, run: Run, thing: Thing) => {
  const way: Direction = foe.x < thing.x ? -1 : 1
  setWill(foe, {
    things: willOf(foe).things.map((one) =>
      one === thing ? { ...one, phase: "back", steps: 0, way } : one,
    ),
  })
  antic(foe, run, "returned", { x: thing.x, y: thing.y - 60 })
}

/** She gets something, and for a while she only has eyes for that. */
const take = (
  foe: Foe,
  run: Run,
  thing: Thing,
  { costs, holds }: Readonly<{ costs: number; holds: number }>,
) => {
  const isLeft = thing.phase !== "back"
  antic(foe, run, isLeft ? `gets ${thing.name}` : "bumped")
  setWill(foe, { holds: Math.max(willOf(foe).holds, holds), isGiven: true })
  const way: Direction = thing.x <= foe.x ? 1 : -1
  hurtFoe(run, foe, costs, way, { isMighty: true, push: 0 })
  setWill(foe, { isGiven: false })
}

type Goes = (thing: Thing, foe: Foe, run: Run) => Thing | null

const held = (thing: Thing): Thing => ({ ...thing, phase: "held", steps: 0 })

const fall: Goes = (thing, foe, run) => {
  const { steps, fromY, heir } = thing
  const top = heir === "lord" ? foe.homeY - foe.height + 34 : foe.homeY
  const y = fromY + (top - fromY) * Math.min(1, steps / FALLS) ** 2
  if (steps < FALLS) return { ...thing, y }
  if (heir === "lord") {
    take(foe, run, thing, LEFT.bath)
    return held({ ...thing, x: foe.x, y: top })
  }
  antic(foe, run, "lands", { x: thing.x, y: foe.homeY })
  return { ...thing, y: foe.homeY, phase: "lies", steps: 0 }
}

const roll: Goes = (thing, foe, run) => {
  const x = thing.x + thing.way * ROLLS
  const now = { ...thing, x }
  if (thing.heir === "lord" && Math.abs(x - foe.x) < foe.width / 2) {
    take(foe, run, thing, LEFT.carpet)
    return held({ ...now, x: foe.x })
  }
  return x < CELL || x > widthOf(run) - CELL ? null : now
}

const fling: Goes = (thing, foe, run) => {
  const { steps, heir } = thing
  if (heir === "lord") {
    if (steps < 12) return { ...thing, y: thing.y + 7 }
    take(foe, run, thing, LEFT.silver)
    return held(thing)
  }
  const which = (steps - 1) / SPOONS_APART
  if (Number.isInteger(which) && which < SPOONS.length) {
    const from = { x: foe.x, y: thing.y }
    const to = { x: thing.toX + SPOONS[which], y: run.hero.y - 30 }
    const { flies, ...spoon } = SPOON
    launch(run, {
      look: "spoon",
      ...spoon,
      ...from,
      vx: (to.x - from.x) / flies,
      vy: (to.y - from.y) / flies - (spoon.gravity * flies) / 2,
    })
  }
  return which < SPOONS.length ? thing : null
}

/** Twice, or into her lap. */
const leap: Goes = (thing, foe, run) => {
  const { steps, leaps, heir } = thing
  const waits = leaps > 0 ? CROUCHES : 0
  const part = (steps - waits) / LEAPS
  if (part <= 0) {
    const toX = targetOf(foe, run, heir)
    // It makes up its mind before it leaps.
    const isSet = steps > waits - 12
    const way: Direction = toX < thing.x ? -1 : 1
    return isSet ? thing : { ...thing, toX, way, fromX: thing.x }
  }
  const lap = heir === "lord" ? foe.height - 50 : 0
  const x = thing.fromX + (thing.toX - thing.fromX) * Math.min(1, part)
  const up = lap * part + LEAPS_HIGH * 4 * part * (1 - part)
  if (part < 1) return { ...thing, x, y: foe.homeY - up }
  if (heir === "lord") {
    take(foe, run, thing, LEFT.cat)
    return held({ ...thing, x: foe.x, y: foe.homeY - lap })
  }
  antic(foe, run, "pounces", { x, y: foe.homeY })
  const next = { ...thing, x, y: foe.homeY, fromX: x, steps: 0 }
  return leaps > 0 ? { ...next, phase: "lies" } : { ...next, leaps: leaps + 1 }
}

const pour: Goes = (thing, foe, run) => {
  if (thing.heir === "hero") {
    const { x, y, height } = run.hero
    const roof = ceilingAbove(run.rooms[run.at].grid, x, y - height)
    // Whoever is high up gets it from right under the ceiling.
    const from = Math.max(y - 200, roof + CELL / 2)
    spillCake(run, x, from)
    antic(foe, run, "serves", { x, y: from })
    return null
  }
  setWill(foe, { isBrisk: true })
  antic(foe, run, "sips")
  return null
}

const GOES: Readonly<Record<ThingName, Goes>> = {
  bath: fall,
  carpet: roll,
  silver: fling,
  cat: leap,
  tea: pour,
}

/** It follows whoever gets it, until it is too late to follow. */
const warn = (thing: Thing, foe: Foe, run: Run, left: number): Thing => {
  const { name, heir, x, y } = thing
  const hasStopped = left < STOPS
  if (hasStopped && heir === "hero") return thing
  const at = waitsAt(foe, run, name, heir)
  const toX = targetOf(foe, run, heir)
  // The cat has sat down somewhere, and the carpet lies there.
  const isThere = name === "cat" || name === "carpet"
  const spot = isThere ? { x, y } : at
  const way = isThere ? ((toX < x ? -1 : 1) as Direction) : at.way
  return { ...thing, ...spot, way, toX, fromX: spot.x, fromY: spot.y }
}

const slide = (thing: Thing, foe: Foe, run: Run): Thing | null => {
  const speed = thing.name === "bath" ? SLIDES : ROLLS_BACK
  const x = thing.x + thing.way * speed
  const now = { ...thing, x }
  if (Math.abs(x - foe.x) < foe.width / 2 + 40) {
    take(foe, run, now, BACK)
    return null
  }
  return x < CELL || x > widthOf(run) - CELL ? null : now
}

const goOn = (old: Thing, foe: Foe, run: Run, left: number): Thing | null => {
  const thing = { ...old, wasX: old.x, wasY: old.y, steps: old.steps + 1 }
  switch (thing.phase) {
    case "warns":
      return warn(thing, foe, run, left)
    case "comes":
      return GOES[thing.name](thing, foe, run)
    case "lies":
      return thing.steps < (thing.name === "cat" ? 40 : LIES) ? thing : null
    case "back":
      return slide(thing, foe, run)
    case "held":
      return willOf(foe).holds > 0 ? { ...thing, x: foe.x } : null
  }
}

/** All that is in the hall does a step, with so many left of what she reads. */
export const stepThings = (foe: Foe, run: Run, left: number) => {
  for (const thing of willOf(foe).things) {
    const next = goOn(thing, foe, run, left)
    // She may have cracked, and let go of everything.
    const { things } = willOf(foe)
    setWill(foe, {
      things: things.flatMap((one) =>
        one === thing ? (next ? [next] : []) : [one],
      ),
    })
  }
}

/**
 * Whether all that she has sent has been where it was to go. If she is hasty, it is enough
 * for her that the cat has leapt once.
 */
export const isDelivered = (foe: Foe, run: Run, isHasty: boolean): boolean =>
  willOf(foe).things.every(({ name, phase, x, way, leaps }) => {
    if (phase !== "comes" || (isHasty && leaps > 0)) return true
    return name === "carpet" && (x - run.hero.x) * way > PAST
  })
