import { boxOf, overlaps } from "@/src/sim/body"
import { canCut } from "@/src/sim/stepShots"
import { show } from "@/src/sim/tricks/around"
import { turnBack } from "@/src/sim/turnBack"
import { at, type Trick } from "./trick"

/** How far around the hero the net reaches. */
const AROUND = 34
const HARDER = [1.5, 2.2, 2.2]
/** How fast the other two part from the first. */
const APART = 5

export const butterflyNet: Trick = {
  step(run, level) {
    const { hero, stats } = run
    if (hero.move !== "dash") return
    const { left, right, top, bottom } = boxOf(hero)
    const net = {
      left: left - AROUND,
      right: right + AROUND,
      top: top - AROUND,
      bottom: bottom + AROUND,
    }
    for (const shot of run.shots.filter(canCut)) {
      if (!overlaps(net, boxOf(shot))) continue
      turnBack(run, shot, at(level, HARDER))
      if (!run.shots.includes(shot) || !shot.isFriendly) continue
      show(run, "butterflyNet", "caught", shot, shot.width)
      if (level > 2) {
        for (const side of [-1, 1]) {
          run.shots.push({ ...shot, struck: [], vy: shot.vy + side * APART })
        }
      }
      if (level < 2) continue
      hero.dashRest = 0
      hero.dashes = stats.dashes
    }
  },
}
