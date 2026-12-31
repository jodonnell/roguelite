import type { ShotLook, Shot } from "./shots"
import type { Run } from "./state"
import { stepChick } from "./chick"
import { stepHoot } from "./hoot"

/** Shots that don't just fly on until they hit something. */
export const ownWays: Partial<
  Record<ShotLook, (run: Run, shot: Shot) => void>
> = {
  chick: stepChick,
  hoot: stepHoot,
}
