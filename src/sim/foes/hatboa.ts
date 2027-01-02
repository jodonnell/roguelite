import { clamp } from "@/src/sim/between"
import { type Box, isLedgeAhead } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { hasClearWay } from "./clearWay"
import { type Foe, type FoeKind, type Part, setMood, turnToHero } from "./foe"
import { isDown, lieOn, restedFor, stayDown } from "./liesOn"

const WIDTH = 108
const HEIGHT = 214
/** So high its boxes are without the lid: well over the head of any hero. */
export const RIM = 176
const NOTICES = 7 * CELL
/** Who stands so much higher up is looking down on it. */
const OVER = 2 * CELL
/** It would like to be so near, and shuffles there while nobody jumps. */
const COMES_WITHIN = 4 * CELL
const SHUFFLE_SPEED = 1.8
const IDLE_STEPS = 24

const WINDUP_STEPS = 44
/** So long before it springs its aim is settled. */
const SETTLED_STEPS = 12
/** From the rim of its box to the end of its nose. */
export const LONGEST = 6.2 * CELL
export const SPRING_SPEED = 46
const STRIKE_STEPS = 18
const REST_STEPS = 104
const NECK = 40
const HEAD = 72
const LID = 26
/** It is made of so many pieces, for what it hits and where it can be hit. */
const PIECES = 7
/** So much of it hangs out of the box, and lies on the floor, when it is worn out. */
const LIMP = 150
const LIMP_HEIGHT = 40
/** It falls down in so many steps, and is reeled in again in so many. */
const DOWN_STEPS = 6
const REEL_STEPS = 14
const BUTT = 16

/** How far it is out of its box. */
export const neckOf = ({ mood, moodSteps }: Foe): number =>
  mood === "strike" ? Math.min(LONGEST, moodSteps * SPRING_SPEED) : 0

/** How much of it lies about, from 0 to 1. */
export const limpOf = (foe: Foe): number => {
  if (!isDown(foe)) return 0
  const rested = restedFor(foe)
  return clamp(
    Math.min(rested / DOWN_STEPS, (REST_STEPS - rested) / REEL_STEPS),
    0,
    1,
  )
}

/** A skylight holds it up, lid down: see `pairs/hungHat.ts`. */
export const isHung = ({ bond, mood }: Foe) =>
  bond?.pair === "hungHat" && mood !== "idle"
/** So high over its feet its rim is then. */
export const RIM_HANGING = HEIGHT - RIM

/** The middle of the rim that it comes out of. */
const rimOf = (foe: Foe) => ({
  x: foe.x,
  y: foe.y - (isHung(foe) ? RIM_HANGING : RIM),
})

const around = (x: number, y: number, size: number): Box => ({
  left: x - size / 2,
  right: x + size / 2,
  top: y - size / 2,
  bottom: y + size / 2,
})

const headOf = (foe: Foe): Box => {
  const rim = rimOf(foe)
  const far = Math.max(0, neckOf(foe) - HEAD / 2)
  return around(rim.x + foe.aimX * far, rim.y + foe.aimY * far, HEAD)
}

const partsOf = (foe: Foe): readonly Part[] => {
  const limp = limpOf(foe)
  if (limp > 0) {
    const [near, far] = [foe.width / 2, foe.width / 2 + LIMP * limp]
    const ends = [foe.x + foe.facing * near, foe.x + foe.facing * far]
    const box = {
      left: Math.min(...ends),
      right: Math.max(...ends),
      top: foe.y - LIMP_HEIGHT,
      bottom: foe.y,
    }
    // And the rest hangs down from the rim.
    const side = [foe.x, foe.x + foe.facing * (near + NECK)]
    const hanging = {
      left: Math.min(...side),
      right: Math.max(...side),
      top: foe.y - RIM - NECK / 2,
      bottom: foe.y,
    }
    return [box, hanging].map((one) => ({ box: one, hurts: false }))
  }
  if (foe.mood === "windup") {
    // It has put its head out.
    const y = isHung(foe) ? foe.y : foe.y - HEIGHT
    return [{ box: around(foe.x, y, HEAD), hurts: false }]
  }
  if (foe.mood !== "strike") return []
  const long = neckOf(foe)
  const rim = rimOf(foe)
  const neck = Array.from({ length: PIECES }, (_, i) => {
    const far = ((i + 0.5) * Math.max(0, long - HEAD / 2)) / PIECES
    return around(rim.x + foe.aimX * far, rim.y + foe.aimY * far, NECK)
  })
  const head = headOf(foe)
  // It wears its lid for a hat, which harms nobody.
  const lid = { ...head, top: head.top - LID, bottom: head.top }
  const all = [...neck, head].map((box) => ({ box, hurts: true }))
  return isHung(foe) ? all : [...all, { box: lid, hurts: false }]
}

/** Whether the hero is higher up than it is: in the air, or on something over it. */
const isOver = (foe: Foe, { hero }: Run) =>
  !hero.isGrounded || foe.y - hero.y >= OVER

/** Looks at who is up there. At anybody else it springs straight out, over their head. */
const takeAim = (foe: Foe, run: Run) => {
  const { hero } = run
  const rim = rimOf(foe)
  const across = hero.x - rim.x
  const up = isOver(foe, run)
    ? Math.max(0, rim.y - (hero.y - hero.height / 2))
    : 0
  const far = Math.hypot(across, up) || 1
  foe.aimX = across / far
  foe.aimY = -up / far
  if (Math.abs(across) > foe.width / 4) turnToHero(foe, run)
}

const isNear = (foe: Foe, run: Run) => {
  const { hero } = run
  return (
    hero.move !== "hurt" &&
    Math.hypot(hero.x - foe.x, hero.y - foe.y) < NOTICES &&
    hasClearWay(foe, run)
  )
}

const shuffle = (foe: Foe, run: Run) => {
  const { hero } = run
  const { grid } = run.rooms[run.at]
  const away = Math.abs(hero.x - foe.x)
  const isOnFloor = Math.abs(hero.y - foe.y) < 2 * CELL
  if (away > foe.width / 2) turnToHero(foe, run)
  const comes =
    isOnFloor &&
    away > COMES_WITHIN &&
    away < 2 * NOTICES &&
    !isLedgeAhead(foe, grid, foe.facing)
  foe.vx = comes ? foe.facing * SHUFFLE_SPEED : 0
}

/**
 * A feather boa on top of a tower of hatboxes, so that nobody is higher up than it is. It
 * always strikes high: at who jumps or stands on a ledge, and else straight out, over all
 * heads. So stay down, and then hit it while it hangs to the floor.
 */
export const hatboa: FoeKind = {
  name: "Hatboa",
  mark: "H",
  width: WIDTH,
  height: HEIGHT,
  health: 26,
  weight: 1.7,
  touch: 16,
  gold: 12,
  // It makes one jump along the floor, just where this one strikes.
  goesWith: ["tapewyrm", "fortywink", "skylurk"],
  bestWith: ["tapewyrm"],
  parts: partsOf,
  softness: (foe) => (isDown(foe) ? 1.5 : 1),
  onHit: stayDown,
  tramples: (foe) =>
    foe.mood === "strike" ? { box: headOf(foe), damage: BUTT } : null,
  act(foe, run) {
    lieOn(foe)
    switch (foe.mood) {
      case "idle":
        shuffle(foe, run)
        if (foe.moodSteps > IDLE_STEPS && isNear(foe, run)) {
          setMood(foe, "windup")
        }
        break
      case "windup":
        foe.vx = 0
        if (foe.moodSteps <= WINDUP_STEPS - SETTLED_STEPS) takeAim(foe, run)
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike":
        foe.vx = 0
        if (foe.moodSteps >= STRIKE_STEPS) setMood(foe, "rest")
        break
      case "rest":
        foe.vx = clamp(foe.vx, -2, 2) * 0.8
        if (foe.moodSteps >= REST_STEPS) setMood(foe, "idle")
        break
    }
  },
}
