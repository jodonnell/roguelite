import type { Box, Direction } from "@/src/sim/body"
import { clamp } from "@/src/sim/between"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import type { Foe, Part } from "./foe"
import {
  antic,
  type Heir,
  type PageName,
  setWill,
  type Thing,
  type ThingName,
  widthOf,
  willOf,
} from "./notarantulaWill"

/*
 * What is left to somebody, and how it gets there: the bath falls, the carpet rolls,
 * and the cat leaps.
 */

/** How long she reads it out, what she loses by it, and how long she holds on to it. */
export const LEFT: Readonly<
  Record<ThingName, Readonly<{ reads: number; costs: number; holds: number }>>
> = {
  bath: { reads: 88, costs: 110, holds: 120 },
  carpet: { reads: 78, costs: 85, holds: 110 },
  cat: { reads: 78, costs: 42, holds: 170 },
}
/** All of it at once: that is a long page. */
const READS_ALL = 176
export const readsOf = (what: PageName) =>
  what === "all" ? READS_ALL : LEFT[what].reads
/** What is on a page, and how long after the first each comes, to a hero and to her. */
const thingsOn = (what: PageName): readonly ThingName[] =>
  what === "all" ? ["bath", "carpet", "cat"] : [what]
const AFTER: Readonly<Record<Heir, readonly number[]>> = {
  hero: [0, 24, 116],
  lord: [0, 20, 52],
}
/** What is sent back does this much to her, and has her hold her head for so long. */
const BACK = { costs: 54, holds: 44 }

export const BATH = { width: 196, height: 128 }
/** It follows somebody until so long before it falls. */
const STOPS = 25
const FALLS = 17
const SPLASH = { steps: 9, half: 150, high: 48 }
/** So long it stays where it has come down, for whoever has a use for it. */
export const LIES = 420
/** She sits down in it if she comes down as near to it as this. */
const FITS = 150
const SLIDES = 19

export const CARPET = { size: 112 }
const ROLLS = 13.5
const ROLLS_BACK = 22
const PAST = 3.5 * CELL

export const CAT = { width: 104, height: 84 }
const CROUCHES = 34
const LEAPS = 28
const LEAPS_HIGH = 210
/** So far from the hero it comes in. */
const CAT_FAR = 460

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
    return { x: clamp(at, 170, wide - 170), y: floor - 720, way: side }
  if (name === "carpet") {
    const x = side < 0 ? CELL + 64 : wide - CELL - 64
    return { x, y: floor, way: -side as Direction }
  }
  const aside = at + side * CAT_FAR
  const isIn = aside > 2 * CELL && aside < wide - 2 * CELL
  const from = isIn ? side : (-side as Direction)
  const x = clamp(at + from * CAT_FAR, 2 * CELL, wide - 2 * CELL)
  return { x, y: floor, way: -from as Direction }
}

const callFor = (foe: Foe, run: Run, name: ThingName, heir: Heir): Thing => {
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
  if (phase !== "comes" || steps < 0) return null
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

/** Whether a blow sends it back to her. */
export const canSend = ({ name, heir, phase, steps }: Thing) =>
  heir === "hero" &&
  ((name === "bath" && phase === "lies") ||
    (name === "carpet" && phase === "comes" && steps >= 0))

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
  setWill(foe, { holds: Math.max(willOf(foe).holds, holds) })
  const way: Direction = thing.x <= foe.x ? 1 : -1
  hurtFoe(run, foe, costs, way, { isMighty: true, push: 0 })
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

const GOES: Readonly<Record<ThingName, Goes>> = {
  bath: fall,
  carpet: roll,
  cat: leap,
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
  const isLow = foe.homeY - foe.y < CARPET.size
  if (isLow && Math.abs(x - foe.x) < foe.width / 2 + 40) {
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
      // Others come before it.
      if (thing.steps < 0) return warn(thing, foe, run, -thing.steps)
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
    setWill(foe, {
      things: willOf(foe).things.flatMap((one) =>
        one === thing ? (next ? [next] : []) : [one],
      ),
    })
  }
}

/** She begins to read a page, and one sees where all that is on it waits. */
export const callAll = (foe: Foe, run: Run, what: PageName) => {
  const names = thingsOn(what)
  // Of what still lies there from before, there is only one.
  const others = willOf(foe).things.filter(({ name }) => !names.includes(name))
  const called = names.map((name) => callFor(foe, run, name, "hero"))
  setWill(foe, { things: [...others, ...called] })
}

/** What she has read out comes, one after the other. */
export const handOut = (foe: Foe) => {
  let count = 0
  const things = willOf(foe).things.map((one): Thing => {
    if (one.phase !== "warns") return one
    const steps = -AFTER[one.heir][count]
    count += 1
    return { ...one, phase: "comes", steps }
  })
  // She has no more use for the page.
  setWill(foe, { things, page: null })
}

/** What hasn't come yet doesn't come any more, unless it is on its way to her. */
export const callOff = (foe: Foe) =>
  setWill(foe, {
    things: willOf(foe).things.filter(
      ({ phase, steps, heir }) =>
        phase !== "warns" && (heir === "lord" || steps >= 0),
    ),
  })

/** She comes down in a bath that lies there, and it nearly fits. */
export const sitDown = (foe: Foe, run: Run) => {
  const bath = willOf(foe).things.find(
    ({ name, phase, x }) =>
      name === "bath" && phase === "lies" && Math.abs(x - foe.x) < FITS,
  )
  if (!bath) return
  const y = foe.homeY - foe.height + 34
  const own = { ...held(bath), x: foe.x, y, wasX: foe.x, wasY: y }
  setWill(foe, {
    things: willOf(foe).things.map((one) => (one === bath ? own : one)),
  })
  take(foe, run, own, LEFT.bath)
}

/** Whether all that she has sent has been where it was to go. */
export const isDelivered = (foe: Foe, run: Run): boolean =>
  willOf(foe).things.every(({ name, phase, x, way, steps }) => {
    if (phase !== "comes") return true
    if (steps < 0) return false
    return name === "carpet" && (x - run.hero.x) * way > PAST
  })
