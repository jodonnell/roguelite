import { sinOf } from "@/src/sim/angles"
import { ACROSS_STEPS, pivotOf, rodOf, SWING } from "@/src/sim/foes/moonbob"
import { launch } from "@/src/sim/shots"
import type { Champion } from "./champion"
import { SOFTNESS } from "./daze"

/** Where they come down: from the middle, 0, to where it is at its highest, 1. */
const STARS = [0.25, 0.68, 1.1]
const FLIGHT_STEPS = 80
const GRAVITY = 0.19
/** It is dizzy for so much longer than others of its kind. */
const LONGER = 50

/**
 * At the far end of its swing it sheds stars, and they fall on that side. So wait
 * for it where it began, and be back under it when it sees stars itself.
 */
export const moonbob: Champion = {
  name: "Mother Gibbous",
  greeting: "Stay up late, did we?",
  size: 1.1,
  crown: 12,
  health: 1.7,
  chances: 12,
  gold: 55,
  // Each swing wears it out.
  wants: () => true,
  traits: { softness: ({ mood }) => (mood === "rest" ? SOFTNESS : 1) },
  trick: {
    extra(foe, run) {
      const { reign } = foe
      if (
        foe.mood === "rest" &&
        foe.moodSteps === LONGER &&
        reign?.beat === 0
      ) {
        reign.beat = 1
        foe.moodSteps = 0
      }
      if (foe.mood !== "strike" || foe.moodSteps !== ACROSS_STEPS) return
      const pivot = pivotOf(foe, run.rooms[run.at].grid)
      const reach = sinOf(SWING) * rodOf(foe, pivot)
      const y = foe.y - foe.height / 2
      STARS.forEach((far, i) => {
        const steps = FLIGHT_STEPS + i * 10
        launch(run, {
          look: "star",
          size: 34,
          damage: 12,
          gravity: GRAVITY,
          x: foe.x,
          y,
          vx: (pivot.x + foe.facing * reach * far - foe.x) / steps,
          vy: (foe.homeY - y) / steps - (GRAVITY * steps) / 2,
        })
      })
    },
  },
}
