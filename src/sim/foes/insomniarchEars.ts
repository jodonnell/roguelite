import type { Direction } from "@/src/sim/body"
import type { Run } from "@/src/sim/state"
import type { Foe } from "./foe"

/*
 * What the Insomniarch keeps in mind. He wears a mask over his eyes, and strikes where it
 * is loudest: that is the hero, unless one of his own alarm clocks rings.
 */

/** What he is up to. It is never changed in place. */
export type Vigil = Readonly<{
  /** What he still does before he has to yawn, and what he did last. */
  row: readonly string[]
  did: string
  /** How many sheep he has sent this time. */
  sent: number
  /** How many of them came back to him. At the third he is asleep. */
  counted: number
  /** Where the snuffer stands or hangs, or null if he has it over his shoulder. */
  cone: Readonly<{ x: number; y: number }> | null
  /** Blows in a row add up to stars, from 0 to 1. So many steps ago was the last. */
  daze: number
  since: number
  /** So many blows in a row came from one spot, and where that is. */
  stays: number
  spot: number
  /** His health a step ago. */
  was: number
}>

const AWAKE: Vigil = {
  row: [],
  did: "",
  sent: 0,
  counted: 0,
  cone: null,
  daze: 0,
  since: 0,
  stays: 0,
  spot: 0,
  was: Infinity,
}

export const vigilOf = ({ vigil }: Foe): Vigil => vigil ?? AWAKE
export const setVigil = (foe: Foe, what: Partial<Vigil>) => {
  foe.vigil = { ...vigilOf(foe), ...what }
}

/** An alarm clock that rings is louder than any hero. */
export const loudestIn = ({ shots, hero }: Run): number =>
  shots.find(
    ({ look, isEcho, isFriendly }) => look === "alarm" && isEcho && !isFriendly,
  )?.x ?? hero.x

/** On which side of him this is. */
export const sideOf = (foe: Foe, x: number): Direction => (x < foe.x ? -1 : 1)
