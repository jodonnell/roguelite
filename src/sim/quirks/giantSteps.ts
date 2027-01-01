import { type Box, boxOf, overlaps } from "@/src/sim/body"
import { type Foe, setMood } from "@/src/sim/foes/foe"
import { ceilingAbove } from "@/src/sim/grid"
import { hurtHero } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { natureOf } from "@/src/sim/stepFoes"
import { isHeavy } from "@/src/sim/tricks/around"
import { hurtLightly } from "./hurtLightly"
import type { Quirk } from "./quirk"

/** A stone that a heavy step has shaken loose. It comes down where that was. */
export type Stone = {
  id: number
  x: number
  /** Its middle now, a step ago, and how far down it goes. */
  y: number
  wasY: number
  floor: number
  vy: number
  /** Steps until it falls. Until then, dust shows where. */
  waits: number
}

/** So long there is only dust. It is more than enough to walk away. */
export const GIANT_WARNING = 48
export const STONE_SIZE = 62
/** How far a step is felt, and by whoever is on the same floor. */
const REACH = 340
const LEVEL = 70
/** It walks so far with each step. */
const STRIDE = 118
const HOPS = 11
const FORGETS_STEPS = 26
/** Whoever was just shaken holds on to something for so long. */
const HOLDS_ON = 130
/** Not every step loosens one. */
const NEXT_STONE = 150
/** A run begins with a small drop, which is over by this step. */
const COMES_IN = 5
const HIGHEST = 640
const GRAVITY = 1.1
const FASTEST = 26
const HARM = 12
const CRUSHES = 2.5

const shake = (run: Run, foe: Foe, shaken: Record<number, number>) => {
  const { hero, step } = run
  const isNear =
    foe.isGrounded &&
    Math.abs(foe.x - hero.x) < REACH &&
    Math.abs(foe.y - hero.y) < LEVEL
  if (!isNear || isHeavy(foe) || natureOf(foe).isBoss) return
  if ((shaken[foe.id] ?? 0) > step || foe.heldSteps > 0) return
  shaken[foe.id] = step + HOLDS_ON
  foe.vy = -HOPS
  foe.vx = 0
  foe.stunSteps = Math.max(foe.stunSteps, FORGETS_STEPS)
  setMood(foe, "idle")
}

/** The stone comes from the ceiling, or from not too far up if that is very high. */
const loosen = (run: Run, stones: Stone[]) => {
  const { hero, rooms, at, step } = run
  const { x } = hero
  const top = ceilingAbove(rooms[at].grid, x, hero.y - hero.height)
  const y = Math.max(top, hero.y - HIGHEST) + STONE_SIZE / 2
  stones.push({
    id: step,
    x,
    y,
    wasY: y,
    floor: hero.y,
    vy: 0,
    waits: GIANT_WARNING,
  })
}

const boxAround = ({ x, y }: Stone): Box => {
  const half = STONE_SIZE / 2
  return { left: x - half, right: x + half, top: y - half, bottom: y + half }
}

/** Tells whether it is still on its way. */
const fall = (run: Run, stone: Stone): boolean => {
  stone.wasY = stone.y
  if (stone.waits > 0) {
    stone.waits -= 1
    return true
  }
  stone.vy = Math.min(FASTEST, stone.vy + GRAVITY)
  stone.y = Math.min(stone.floor - STONE_SIZE / 2, stone.y + stone.vy)
  const box = boxAround(stone)
  const hit = run.rooms[run.at].foes.filter((foe) => overlaps(box, boxOf(foe)))
  const { damage, cuts } = run.stats
  for (const foe of hit) {
    hurtLightly(run, foe, damage * cuts * CRUSHES, foe.x < stone.x ? -1 : 1)
  }
  const hasHit = overlaps(box, boxOf(run.hero))
  if (hasHit) hurtHero(run, HARM, stone.x, { quirk: "giantSteps" })
  const isDown = stone.y >= stone.floor - STONE_SIZE / 2
  if (!isDown && !hasHit && hit.length === 0) return true
  run.events.push({ type: "stoneBroke", x: stone.x, y: stone.y })
  return false
}

const tramp = ({ odd, hero, events }: Run) => {
  if (!hero.isGrounded) return
  odd.strode = (odd.strode ?? 0) + Math.abs(hero.vx)
  if (odd.strode < STRIDE) return
  odd.strode = 0
  events.push({ type: "tramp", x: hero.x, y: hero.y })
}

export const giantSteps: Quirk = {
  name: "Walks Like a Giant",
  blurb:
    "Your landings shake enemies off their feet. They shake stones loose, too: step aside!",
  step(run) {
    const stones = (run.odd.stones ??= [])
    run.odd.stones = stones.filter((stone) => fall(run, stone))
    tramp(run)
  },
  react(run) {
    const { odd, events, hero, step } = run
    if (events.some(({ type }) => type === "room")) {
      Object.assign(odd, { stones: [], shaken: {} })
      return
    }
    if (!events.some(({ type }) => type === "land" || type === "slam")) return
    events.push({ type: "quake", x: hero.x, y: hero.y, reach: REACH })
    odd.shaken ??= {}
    for (const foe of run.rooms[run.at].foes) shake(run, foe, odd.shaken)
    const stones = (odd.stones ??= [])
    // Whoever has just come in at the gate has done nothing yet, and looks around.
    if (step <= COMES_IN) return
    // Without foes it could only hit the hero.
    if (run.rooms[run.at].foes.length === 0) return
    if (step < (odd.nextStone ?? 0)) return
    odd.nextStone = step + NEXT_STONE
    loosen(run, stones)
  },
}
