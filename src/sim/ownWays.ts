import { holdStill } from "./body"
import type { ShotLook, Shot } from "./shots"
import type { Run } from "./state"
import { stepChick } from "./chick"
import { stepPlumb } from "./foes/hundredwightPlumb"
import { stepHoop } from "./foes/hundredwightRing"
import { stepHoot } from "./hoot"
import { grow } from "./weeds"

/** It is in the way for a while, and does nothing by itself. */
const lieStill = (run: Run, shot: Shot) => {
  holdStill(shot)
  shot.age += 1
  if (shot.age > (shot.lasts ?? 0)) {
    run.shots = run.shots.filter((other) => other !== shot)
  }
}

/** Shots that don't just fly on until they hit something. */
export const ownWays: Partial<
  Record<ShotLook, (run: Run, shot: Shot) => void>
> = {
  chick: stepChick,
  // The two of the Hundredwight know this file too, so it asks them only later.
  hoop: (run, shot) => stepHoop(run, shot),
  hoot: stepHoot,
  plumb: (run, shot) => stepPlumb(run, shot),
  rubble: lieStill,
  sprout: grow,
}
