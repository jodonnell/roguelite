import type { Castle } from "@/src/sim/castle"
import type { Run } from "@/src/sim/state"

/** A key to the door of the boss: see `turnkey.ts`. */
export type DoorKey = {
  room: number
  /** The number of the foe that has it, unless it is in the air or found. */
  by: number | null
  /** On its way to another, from where it was thrown. */
  flight: {
    fromX: number
    fromY: number
    x: number
    y: number
    wasX: number
    wasY: number
    to: number
    steps: number
  } | null
  /** For so many steps whoever has it holds it fast. */
  rest: number
  isFound: boolean
}

export const newKey = (room: number, by: number): DoorKey => ({
  room,
  by,
  flight: null,
  rest: 0,
  isFound: false,
})

type Keyed = Pick<Run, "candles">

/** All keys that there are in this castle, found or not. */
export const keysOf = ({ candles }: Keyed): readonly DoorKey[] =>
  candles.keys ?? []

export const isLockedTo = (
  run: Keyed & Readonly<{ castle: Castle }>,
  hall: number,
): boolean =>
  hall === run.castle.boss && keysOf(run).some(({ isFound }) => !isFound)
