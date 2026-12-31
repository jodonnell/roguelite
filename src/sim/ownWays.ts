import { holdStill } from "./body"
import type { ShotLook, Shot } from "./shots"
import type { Run } from "./state"
import { stepChick } from "./chick"
import { stepHoot } from "./hoot"
import { stepTome } from "./tome"
import { grow } from "./weeds"

/** It is in the way for a while, and does nothing by itself. */
const lieStill = (run: Run, shot: Shot) => {
  holdStill(shot)
  shot.age += 1
  if (shot.age > (shot.lasts ?? 0)) {
    run.shots = run.shots.filter((other) => other !== shot)
  }
}

/**
 * Shots that don't just fly on until they hit something. They are asked for late, as
 * some of them need finds, and those need this.
 */
export const ownWays: Partial<
  Record<ShotLook, (run: Run, shot: Shot) => void>
> = {
  chick: (run, shot) => stepChick(run, shot),
  hoot: (run, shot) => stepHoot(run, shot),
  rubble: lieStill,
  sprout: (run, shot) => grow(run, shot),
  tome: (run, shot) => stepTome(run, shot),
}
