import { boxOf, type Direction } from "./body"
import type { Foe } from "./foes/foe"
import { blowOnPan } from "./furniture/greatScales"
import { isStoneAt } from "./grid"
import { ownStats } from "./ringers"
import { hitIn } from "./hits"
import type { Run } from "./state"
import { kindOf } from "./stepFoes"
import { awayFrom } from "./strike"

/*
 * What the miller's weight does to a room: his roll, the floor that shakes, and
 * foes that fly into others.
 */

/** From this weight on, a foe stops the stone instead of going under it. */
const TOO_HEAVY = 2

export const isSmall = ({ kind, reign }: Foe) =>
  !reign && kindOf(kind).weight < TOO_HEAVY

export const ROLL_PART = 0.6
const ROLL_AROUND = 14
const ROLL_PUSH = 1.1
/** Whoever has just bounced off something isn't hurt by it. */
const CRASH_SAFE_STEPS = 20

const millerOf = ({ hero }: Run) =>
  hero.knack?.of === "miller" ? hero.knack : null

export const rollBox = (hero: Run["hero"]) => {
  const { left, right, top, bottom } = boxOf(hero)
  return { left: left - ROLL_AROUND, right: right + ROLL_AROUND, top, bottom }
}

/** Rolls over all that is small, each once, and stops at what is not. */
export const runOver = (run: Run, stop: () => void) => {
  const { hero } = run
  const knack = millerOf(run)
  if (!knack) return
  if (hero.moveSteps === 0) knack.rolledOver = []
  const { damage, push } = ownStats(run)
  let isStopped = false
  hitIn(
    run,
    rollBox(hero),
    (foe) => {
      isStopped ||= !isSmall(foe)
      return damage * ROLL_PART
    },
    {
      kind: "knack",
      struck: knack.rolledOver,
      pushTo: () => push * ROLL_PUSH,
    },
  )
  if (!isStopped) return
  hero.safeSteps = Math.max(hero.safeSteps, CRASH_SAFE_STEPS)
  stop()
}

/** How far to each side the floor shakes. */
export const QUAKE_REACH = 330
/** How hard that is, as a part of a heave. */
export const QUAKE_PART = 0.4
const QUAKE = { height: 46, up: 10, force: 0.8 }

export const quakeBox = ({ x, y }: Run["hero"]) => ({
  left: x - QUAKE_REACH,
  right: x + QUAKE_REACH,
  top: y - QUAKE.height,
  bottom: y + 10,
})

/** The floor shakes on both sides, and lifts all that is light off its feet. */
export const quake = (run: Run) => {
  const { hero, events } = run
  const { x, y } = hero
  const { damage } = run.stats
  const struck: number[] = []
  hitIn(run, quakeBox(hero), () => damage * QUAKE_PART, {
    kind: "knack",
    struck,
    wayTo: awayFrom(hero),
    pushTo: () => 0.4,
  })
  blowOnPan(run, quakeBox(hero))
  for (const foe of run.rooms[run.at].foes) {
    if (struck.includes(foe.id) && isSmall(foe)) foe.vy = -QUAKE.up
  }
  const at = { x: x + hero.facing * 120, y }
  const { force } = QUAKE
  events.push({ type: "knack", hero: "miller", what: "quake", force, ...at })
}

/** A foe that a full blow has thrown, or what is left of it. */
export type Hurled = {
  x: number
  y: number
  vx: number
  width: number
  height: number
  steps: number
  /** Whom it has flown into already, and itself, by number. */
  struck: number[]
}

const HURLED = { speed: 34, drag: 0.93, steps: 26, part: 0.75, push: 1 }

export const hurl = (foe: Foe, way: Direction): Hurled => ({
  x: foe.x,
  y: foe.y,
  vx: way * HURLED.speed,
  width: foe.width,
  height: foe.height,
  steps: 0,
  struck: [foe.id],
})

/** Lets it fly on and hit whoever is in its way. Tells whether it still flies. */
export const stepHurled = (run: Run, thing: Hurled): boolean => {
  const { x: from, y, width, height } = thing
  const { grid } = run.rooms[run.at]
  thing.steps += 1
  thing.x += thing.vx
  thing.vx *= HURLED.drag
  const way = thing.vx < 0 ? -1 : 1
  const { damage } = ownStats(run)
  const hits = thing.struck.length
  hitIn(
    run,
    {
      left: Math.min(from, thing.x) - width / 2,
      right: Math.max(from, thing.x) + width / 2,
      top: y - height,
      bottom: y,
    },
    () => damage * HURLED.part,
    {
      kind: "knack",
      struck: thing.struck,
      wayTo: () => way,
      pushTo: () => HURLED.push,
    },
  )
  if (thing.struck.length > hits) {
    const at = { x: thing.x, y: y - height / 2 }
    const what = "bowled"
    run.events.push({ type: "knack", hero: "miller", what, force: 0.2, ...at })
  }
  const front = thing.x + (way * width) / 2
  return thing.steps < HURLED.steps && !isStoneAt(grid, front, y - height / 2)
}
