import { boxOf, holdStill, overlaps } from "./body"
import type { Foe } from "./foes/foe"
import { hurtHero } from "./hurt"
import { launch, type Shot } from "./shots"
import type { Run } from "./state"

/*
 * What comes up where a pip has come down. It does nothing until it is ripe, and whoever
 * mows it sends its fluff home.
 */

/** It takes so long to get ripe, and is gone after a while. */
export const WEED = {
  look: "sprout",
  size: 70,
  damage: 13,
  waits: 120,
  lasts: 205,
} as const

const FLUFF_SPEED = 19
/** What its fluff does, as a part of a blow. */
const FLUFF_PART = 1.7

/** Stands there, gets ripe, and then hurts whoever touches it. */
export const grow = (run: Run, shot: Shot) => {
  holdStill(shot)
  shot.age += run.help.pace
  if (shot.age > (shot.lasts ?? 0)) {
    run.shots = run.shots.filter((other) => other !== shot)
    return
  }
  if (shot.age <= (shot.waits ?? 0)) return
  if (!overlaps(boxOf(run.hero), boxOf(shot))) return
  hurtHero(run, shot.damage, shot.x, { shot })
}

/** Sends the fluff of a weed to who has sown it, or else to who is nearest. */
export const mow = (run: Run, shot: Shot) => {
  const y = shot.y - shot.height
  const wayTo = (foe: Foe) => {
    const right = foe.x - shot.x
    const down = foe.y - foe.height * 0.6 - y
    return { right, down, far: Math.hypot(right, down) || 1 }
  }
  const [near] = run.rooms[run.at].foes
    .map((foe) => ({ ...wayTo(foe), isLord: !!foe.reign }))
    .sort((a, b) => Number(b.isLord) - Number(a.isLord) || a.far - b.far)
  const { right, down, far } = near ?? { right: 0, down: -1, far: 1 }
  launch(run, {
    look: "fluff",
    size: 30,
    damage: run.stats.damage * FLUFF_PART,
    gravity: 0,
    x: shot.x,
    y,
    vx: (right / far) * FLUFF_SPEED,
    vy: (down / far) * FLUFF_SPEED,
    isFriendly: true,
    isLight: true,
    seeks: true,
    lasts: 90,
  })
}
