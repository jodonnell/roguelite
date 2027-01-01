import { holdStill } from "./body"
import { type Shot, type ShotLook, takeAway } from "./shots"
import type { Run } from "./state"
import { stepChick } from "./chick"
import { stepPlumb } from "./foes/hundredwightPlumb"
import { stepAlarm, stepSheep } from "./foes/insomniarchNight"
import { stepHoop } from "./foes/hundredwightRing"
import { stepHoot } from "./hoot"
import { stepKeepsake } from "./hunter/coins"
import { stepTome } from "./tome"
import { grow } from "./weeds"

/** It is in the way for a while, and does nothing by itself. */
const lieStill = (run: Run, shot: Shot) => {
  holdStill(shot)
  shot.age += 1
  if (shot.age > (shot.lasts ?? 0)) {
    takeAway(run, shot)
  }
}

/**
 * Shots that don't just fly on until they hit something. They are asked for late, as
 * some of them need finds, and those need this.
 */
export const ownWays: Partial<
  Record<ShotLook, (run: Run, shot: Shot) => void>
> = {
  // These know this file too, so it asks them only later.
  alarm: (run, shot) => stepAlarm(run, shot),
  chick: (run, shot) => stepChick(run, shot),
  keepsake: (run, shot) => stepKeepsake(run, shot),
  hoop: (run, shot) => stepHoop(run, shot),
  hoot: (run, shot) => stepHoot(run, shot),
  plumb: (run, shot) => stepPlumb(run, shot),
  rubble: lieStill,
  sheep: (run, shot) => stepSheep(run, shot),
  sprout: (run, shot) => grow(run, shot),
  tome: (run, shot) => stepTome(run, shot),
}
