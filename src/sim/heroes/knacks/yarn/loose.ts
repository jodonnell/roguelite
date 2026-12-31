import { boxOf, holdStill, moveBody, overlaps } from "@/src/sim/body"
import type { Run } from "@/src/sim/state"
import { tell, type Yarn } from "./yarn"

const GRAVITY = 0.9
/** Not before this: first it is seen to fall. */
const WOUND_FROM_AGE = 14
/** From this far she gets it with her needles, and in a dash from further. */
const NEAR = 34
const NEAR_IN_DASH = 150
/** After so long it has had enough of lying about, and rolls home by itself. */
const PATIENCE_STEPS = 270
const HOME_SPEED = 15

export const callHome = (run: Run, yarn: Yarn) => {
  for (const loose of yarn.loose) loose.isComing = true
  const { x, y, height } = run.hero
  tell(run, "call", { x, y: y - height })
}

export const stepLoose = (run: Run, yarn: Yarn) => {
  const { hero } = run
  const { grid } = run.rooms[run.at]
  const near = hero.move === "dash" ? NEAR_IN_DASH : NEAR
  const { left, right, top, bottom } = boxOf(hero)
  const around = {
    left: left - near,
    right: right + near,
    top: top - near,
    bottom: bottom + near,
  }
  for (const loose of yarn.loose) {
    loose.age += 1
    if (loose.age > PATIENCE_STEPS) loose.isComing = true
    if (loose.isComing) {
      holdStill(loose)
      const x = hero.x - loose.x
      const y = hero.y - 40 - loose.y
      const part = Math.min(1, HOME_SPEED / Math.max(1, Math.hypot(x, y)))
      loose.x += x * part
      loose.y += y * part
    } else {
      loose.vy += GRAVITY
      const { vy } = loose
      moveBody(loose, grid)
      if (loose.isGrounded) {
        loose.vx *= 0.94
        if (vy > 4) loose.vy = -vy * 0.4
      }
    }
    if (loose.age < WOUND_FROM_AGE || !overlaps(boxOf(loose), around)) continue
    yarn.loose = yarn.loose.filter((other) => other !== loose)
    yarn.balls += 1
    tell(run, "wind", loose)
  }
}
