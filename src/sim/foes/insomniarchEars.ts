import type { Box, Direction } from "@/src/sim/body"
import type { GameEvent } from "@/src/sim/events"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import type { Foe } from "./foe"

/*
 * What the Insomniarch hears. He wears a mask over his eyes, so this is all that he goes
 * by: where it was loud last, and, as he bends down, the breath of whoever holds still.
 */

/** What he is up to. It is never changed in place. */
export type Vigil = Readonly<{
  /** Where it was loud last, if he hasn't seen to that yet, and for how long it is quiet. */
  heard: number | null
  quiet: number
  /** How far he has bent down, from 0 to 1. */
  lean: number
  /** For how many steps his ear has been right at the hero, who has held still. */
  at: number
  /** He thinks that he has heard something: for so many steps more he only wonders. */
  doubt: number
  /** How much somebody has walked about since he has bent down. */
  trodden: number
  /** How many sheep he has sent, and how many he has counted. */
  sent: number
  counted: number
  /** Whether the hero is near enough for a blow to be felt through so much flannel. */
  isNear: boolean
  /** Where the snuffer stands or hangs, or null if he has it over his shoulder. */
  cone: Readonly<{ x: number; y: number }> | null
  /** What he has done last, so that it isn't always the same. */
  last: string
}>

export const AWAKE: Vigil = {
  heard: null,
  quiet: 0,
  lean: 0,
  at: 0,
  doubt: 0,
  trodden: 0,
  sent: 0,
  counted: 0,
  isNear: false,
  cone: null,
  last: "",
}

export const vigilOf = ({ vigil }: Foe): Vigil => vigil ?? AWAKE
export const setVigil = (foe: Foe, what: Partial<Vigil>) => {
  foe.vigil = { ...vigilOf(foe), ...what }
}

/** Right before his feet, when he has bent down, is the mouth of his ear. */
export const EAR_FAR = 165
const EAR_HIGH = 92
/** It can be struck from here on, as it is low enough by then. */
const IS_LOW = 0.7
const EAR_SIZE = 62

export const earOf = (foe: Foe) => ({
  x: foe.x + foe.facing * EAR_FAR,
  y: foe.y - EAR_HIGH,
})

export const earBox = (foe: Foe): Box | null => {
  if (vigilOf(foe).lean < IS_LOW) return null
  const { x, y } = earOf(foe)
  return {
    left: x - EAR_SIZE,
    right: x + EAR_SIZE,
    top: y - EAR_SIZE,
    bottom: y + EAR_SIZE,
  }
}

/** What is loud: the same as for a Hushpuppet, and whoever is hurt cries out. */
const LOUD: readonly GameEvent["type"][] = [
  "swing",
  "jump",
  "airJump",
  "dash",
  "slam",
  "cast",
  "heroHurt",
]

export const isNoise = ({ type }: GameEvent) => LOUD.includes(type)

/** An alarm clock that rings is louder than all else. */
const ringingIn = ({ shots }: Run) =>
  shots.find(({ look, isEcho }) => look === "alarm" && isEcho)

/** Where it is loud in this step, if it is. As he counts he minds no clock of his. */
export const loudIn = (run: Run, isCounting = false): number | null => {
  const clock = isCounting ? undefined : ringingIn(run)
  if (clock) return clock.x
  const { events, hero } = run
  if (events.some(isNoise)) return hero.x
  const creak = events.find(
    (event) => event.type === "furniture" && event.what === "creaks",
  )
  return creak ? creak.x : null
}

/** With his ear near the floor he hears each step on it, and those at his feet best. */
const STEP_SPEED = 1.2
const IS_CLOSE = 2.4 * CELL
/** So much of walking gives one away. */
export const TREADS = 9
const FROM_AFAR = 0.5

export const treadsBy = (foe: Foe, { hero }: Run): number => {
  const isWalking = hero.isGrounded && Math.abs(hero.vx) > STEP_SPEED
  if (!isWalking || vigilOf(foe).lean < IS_LOW) return 0
  return Math.abs(hero.x - earOf(foe).x) < IS_CLOSE ? 1 : FROM_AFAR
}

/** On which side of him this is. */
export const sideOf = (foe: Foe, x: number): Direction => (x < foe.x ? -1 : 1)
