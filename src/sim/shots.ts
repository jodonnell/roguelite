import { type Body, createBody } from "./body"
import type { Run } from "./state"

/** What a shot is drawn as. */
export type ShotLook = "blot" | "chip" | "firefly" | "wave"

/** Something thrown. It flies on by itself until it hits something. */
export type Shot = Body & {
  look: ShotLook
  damage: number
  gravity: number
  /** It is the hero's, and hits foes. */
  isFriendly: boolean
  /** For how many steps it has flown. */
  age: number
}

type Launch = Readonly<
  Pick<Shot, "look" | "damage" | "gravity" | "x" | "y" | "vx" | "vy"> & {
    size: number
    isFriendly?: boolean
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
