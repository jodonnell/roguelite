import { FUSE_STEPS, lightCloud } from "@/src/sim/flour"
import { isSmall } from "@/src/sim/juggernaut"
import { boxesOf } from "@/src/sim/stepFoes"
import type { Find } from "./find"
import { tell } from "./harm"

/** For so long it tickles before somebody has to sneeze. */
export const SNEEZE_STEPS = 24

/** The miller has ground pepper, and all his flour is full of it. */
export const wrongMill: Find = {
  name: "The Wrong Mill",
  line: "It says pepper on it. Nobody had told him.",
  does: "Enemies sneeze in your flour. It explodes.",
  theme: "fire",
  hero: "miller",
  step(run) {
    const { knack } = run.hero
    if (knack?.of !== "miller" || run.freeze > 0) return
    const { foes } = run.rooms[run.at]
    for (const cloud of knack.clouds) {
      if (cloud.fuse !== null) continue
      const nose = foes.find(
        (foe) =>
          foe.safeSteps === 0 &&
          boxesOf(foe).some(
            ({ left, right, top, bottom }) =>
              Math.hypot(
                Math.max(left - cloud.x, 0, cloud.x - right),
                Math.max(top - cloud.y, 0, cloud.y - bottom),
              ) <
              cloud.reach * 0.8,
          ),
      )
      cloud.tickled = nose ? cloud.tickled + 1 : 0
      if (!nose || cloud.tickled < SNEEZE_STEPS) continue
      lightCloud(run, cloud)
      // Nobody runs with its eyes shut. But great ones go on with what they are at.
      if (isSmall(nose)) {
        nose.stunSteps = Math.max(nose.stunSteps, FUSE_STEPS + 2)
      }
      tell(run, "wrongMill", { x: nose.x, y: nose.y - nose.height }, 0)
    }
  },
}
