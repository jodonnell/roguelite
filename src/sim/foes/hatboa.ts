import { clamp } from "@/src/sim/between"
import { type Box, isLedgeAhead } from "@/src/sim/body"
import { CELL, ceilingAbove } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { hasClearWay } from "./clearWay"
import { type Foe, type FoeKind, type Part, setMood, turnToHero } from "./foe"
import {
  HEAD,
  REST_STEPS,
  type Spot,
  spineAt,
  WINDUP_STEPS,
} from "./hatboaSpine"
import { isDown, lieOn, restedFor, stayDown } from "./liesOn"

const WIDTH = 144
const HEIGHT = 300
/** So high its boxes are without the lid: well over the head of any hero. */
export const RIM = 230
const NOTICES = 7 * CELL
/** Who stands so much higher up is looking down on it. */
const OVER = 2 * CELL
/** It would like to be so near, and shuffles there while nobody jumps. */
const COMES_WITHIN = 4 * CELL
const SHUFFLE_SPEED = 1.8
const IDLE_STEPS = 24

/** So long before it springs its aim is settled. */
const SETTLED_STEPS = 16
const STRIKE_STEPS = 18
const NECK = 52
/** Its lid stands out so far over its head, and to both sides of it. */
const LID = 70
const BRIM = 26
const TAIL = 80
/** So large its head is with its feathers: spread out before it springs, and ruffled. */
const SPREAD = 196
const RUFFLED = 136
/** It is made of so many pieces, for what it hits and where it can be hit. */
const PIECES = 9
const BUTT = 16
/** So much air it needs over its feet: reared up, it would be in a lower ceiling. */
const REARS_UP_TO = 9 * CELL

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

/**
 * So many places along it, from the middle of its rim, as if it faced right: the last one
 * is the middle of its head.
 */
export const spineOf = (foe: Foe, count: number): Spot[] => {
  const isWorn = isDown(foe)
  return spineAt(
    {
      mood: isWorn ? "rest" : foe.mood === "idle" ? "inside" : foe.mood,
      steps: isWorn ? restedFor(foe) : foe.moodSteps,
      aim: { ahead: foe.aimX * foe.facing, up: Math.abs(foe.aimY) },
      floor: RIM,
      isHung: isHung(foe),
    },
    count,
  )
}

const around = ([x, y]: Spot, size: number): Box => ({
  left: x - size / 2,
  right: x + size / 2,
  top: y - size / 2,
  bottom: y + size / 2,
})

/** Its neck, and its head as the last of it, where they are in the room. */
const piecesOf = (foe: Foe): Box[] => {
  const rim = rimOf(foe)
  const way = isHung(foe) ? -1 : 1
  return spineOf(foe, PIECES).map(([ahead, down], i) =>
    around(
      [rim.x + ahead * foe.facing, rim.y + down * way],
      i === PIECES - 1 ? HEAD : NECK,
    ),
  )
}
const headOf = (foe: Foe): Box => piecesOf(foe)[PIECES - 1]

/** The end of it that there was no room for, over the rim behind it. */
const tailOf = (foe: Foe): Box => {
  const { x, y } = rimOf(foe)
  const ends = [foe.width / 2, foe.width / 2 + TAIL].map(
    (far) => x - far * foe.facing,
  )
  return {
    left: Math.min(...ends),
    right: Math.max(...ends),
    top: y - TAIL,
    bottom: y + TAIL,
  }
}

const partsOf = (foe: Foe): readonly Part[] => {
  const tail = { box: tailOf(foe), hurts: false }
  if (foe.mood === "idle" && !isDown(foe)) return [tail]
  const pieces = piecesOf(foe)
  const { left, right, top, bottom } = pieces[PIECES - 1]
  const hurts = foe.mood === "strike"
  const all = pieces.map((box) => ({ box, hurts }))
  if (isHung(foe)) return all
  // Its feathers and its lid harm nobody, and a blow at them is one at its head.
  const more = ((isDown(foe) ? RUFFLED : SPREAD) - HEAD) / 2
  const around: Box = hurts
    ? { left: left - BRIM, right: right + BRIM, top: top - LID, bottom: top }
    : {
        left: left - more,
        right: right + more,
        top: top - LID,
        bottom: Math.min(foe.y, bottom + more),
      }
  return [...all, { box: around, hurts: false }, tail]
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
 * rears, draws back from where it is going to go, and always strikes high: at who jumps or
 * stands on a ledge, and else straight out, over all heads. So stay down, and then hit it
 * while it hangs to the floor.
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
  fits: (grid, x, y) => ceilingAbove(grid, x, y - HEIGHT) <= y - REARS_UP_TO,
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
