import { type Body, createBody } from "./body"
import type { Run } from "./state"

/** What a shot is drawn as. */
export type ShotLook = "blot" | "chip" | "wave"

/** Something thrown. It flies on by itself until it hits something. */
export type Shot = Body & {
  look: ShotLook
  damage: number
  gravity: number
}

type Launch = Readonly<
  Pick<Shot, "look" | "damage" | "gravity" | "x" | "y" | "vx" | "vy"> & {
    size: number
  }
>

export const launch = (run: Run, { size, x, y, ...rest }: Launch) => {
  run.shots.push({ ...createBody(x, y, size, size), ...rest })
}
