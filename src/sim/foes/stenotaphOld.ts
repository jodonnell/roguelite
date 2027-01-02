import { cosOf, sinOf } from "@/src/sim/angles"
import { type Box, boxOf, type Direction, overlaps } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { bookIn, foldOf, OWN_WORD, wordOf } from "@/src/sim/record"
import type { Run } from "@/src/sim/state"
import type { Foe } from "./foe"
import type { Attack } from "./stenotaphAttacks"
import { antic, clerkOf, floorUnder, hear, setClerk } from "./stenotaphMind"

/*
 * On the last page he begins again at the beginning, and reads out the lords that were
 * beaten in this castle. Each does once more what it was known for, and is as blind as
 * ever: whoever has learnt from it how to be somewhere else can have him struck by it.
 */

/** What he keeps of the one that he reads out. */
export type Old = Readonly<{
  /** Which side of the hall it comes from. */
  side: Direction
  /** Where it is going, and the floor there. */
  toX: number
  floor: number
  fold: number
}>

type At = Readonly<{ x: number; y: number; isOver: boolean }>
type OldKind = Readonly<{
  windupSteps: number
  width: number
  height: number
  /** Where its feet are after so many steps of its blow. None: it is still waiting. */
  placeAt: (old: Old, steps: number) => At
}>

/** It doesn't take aim any more for so long before it comes. */
const FIXED_STEPS = 27
const EDGE = CELL * 2.4

/* The Bellows runs along the floor, and a little farther than to the hero. */
const RUNS = 18
const TOO_FAR = 280

/* The Quilt comes down like a feather bed, all at once. */
const HANGS = 520
const FALL_STEPS = 28
const LIES_STEPS = 8

/* The clapper swings through the hall on a rope from its middle, there and back. */
export const ROPE = { top: CELL, long: 830 } as const
const WIDEST = 1.08
const SWING_STEPS = 60

export const olds = {
  bellows: {
    windupSteps: 60,
    width: 130,
    height: 112,
    placeAt({ side, toX, fold, floor }, steps) {
      const from = fold + side * (fold - EDGE)
      const far = Math.max(0, (from - toX) * side + TOO_FAR)
      const most = Math.min(far, 2 * (fold - EDGE))
      const gone = Math.min(most, steps * RUNS)
      return { x: from - side * gone, y: floor, isOver: gone >= most }
    },
  },
  quilt: {
    windupSteps: 62,
    width: 310,
    height: 190,
    placeAt({ toX, floor }, steps) {
      const part = Math.min(1, steps / FALL_STEPS)
      const y = floor - HANGS * (1 - part * part)
      return { x: toX, y, isOver: steps >= FALL_STEPS + LIES_STEPS }
    },
  },
  clapper: {
    windupSteps: 60,
    width: 160,
    height: 150,
    placeAt({ side, fold }, steps) {
      const turn = side * WIDEST * cosOf((Math.PI * steps) / SWING_STEPS)
      return {
        x: fold + sinOf(turn) * ROPE.long,
        y: ROPE.top + cosOf(turn) * ROPE.long + 60,
        isOver: steps >= 2 * SWING_STEPS,
      }
    },
  },
} satisfies Record<string, OldKind>

export type OldName = keyof typeof olds
const isOld = (attack: string): attack is OldName => attack in olds

/** Whom he reads out now, where it is, and whether it hurts. */
export const oldIn = (foe: Foe) => {
  const { attack, mood, moodSteps } = foe
  const { old } = clerkOf(foe)
  if (!old || !isOld(attack) || (mood !== "windup" && mood !== "strike")) {
    return null
  }
  const { width, height, placeAt }: OldKind = olds[attack]
  const isHarmful = mood === "strike"
  const { x, y } = placeAt(old, isHarmful ? moodSteps : 0)
  const box: Box = {
    left: x - width / 2,
    right: x + width / 2,
    top: y - height,
    bottom: y,
  }
  return { name: attack, x, y, box, isHarmful, old }
}

const callUp = (foe: Foe, run: Run): Old => {
  const fold = foldOf(run)
  const { hero, rooms, at } = run
  return {
    // It comes from where the hero isn't.
    side: hero.x < fold ? 1 : -1,
    toX: hero.x,
    floor: floorUnder(rooms[at].grid, fold, foe.y - 1),
    fold,
  }
}

const read = (name: OldName): Attack => ({
  windupSteps: olds[name].windupSteps,
  restSteps: 34,
  aim(foe, run, stepsLeft) {
    const old = clerkOf(foe).old
    if (foe.moodSteps <= 1 || !old) {
      setClerk(foe, { old: callUp(foe, run) })
      antic(foe, run, "reads")
    } else if (stepsLeft > FIXED_STEPS) {
      setClerk(foe, { old: { ...old, toX: run.hero.x } })
    }
  },
  strike(foe, run) {
    const now = oldIn(foe)
    const book = bookIn(run)
    if (!now || !book) return true
    if (foe.moodSteps === 1) antic(foe, run, name, now)
    if (overlaps(now.box, boxOf(foe))) {
      const word = wordOf(book) * OWN_WORD
      hear(foe, run, { word, fromX: now.x, isOwn: true })
    }
    return olds[name].placeAt(now.old, foe.moodSteps).isOver
  },
})

export const readings: Readonly<Record<OldName, Attack>> = {
  bellows: read("bellows"),
  quilt: read("quilt"),
  clapper: read("clapper"),
}
