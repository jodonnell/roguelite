import { type Body, createBody } from "./body"
import type { Run } from "./state"

/** What a shot is drawn as. */
export type ShotLook =
  | "bell"
  | "blot"
  | "chip"
  | "firefly"
  | "groan"
  | "knell"
  | "puddle"
  | "puff"
  | "quaver"
  | "squeal"
  | "wave"

/** Something thrown. It flies on by itself until it hits something. */
export type Shot = Body & {
  look: ShotLook
  damage: number
  gravity: number
  /** It is the hero's, and hits foes. */
  isFriendly: boolean
  /** For how many steps it has flown. */
  age: number
  /** After this many steps it goes out, if it does by itself. */
  lasts?: number
  /** For so many steps it only hangs there, to be seen, and hurts nobody. */
  waits?: number
  /** What its speed aside changes by in each step. */
  drift?: number
  /** It goes on after it has hit. */
  goesOn?: boolean
}

type Launch = Readonly<
  Pick<Shot, "look" | "damage" | "gravity" | "x" | "y" | "vx" | "vy"> & {
    size: number
    isFriendly?: boolean
    lasts?: number
    waits?: number
    drift?: number
    goesOn?: boolean
  }
>

export const launch = (
  run: Run,
  { size, x, y, isFriendly = false, ...rest }: Launch,
) => {
  run.shots.push({
    ...createBody(x, y, size, size),
    isFriendly,
    age: 0,
    ...rest,
  })
}
