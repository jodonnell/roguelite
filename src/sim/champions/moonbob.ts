import { sinOf } from "@/src/sim/angles"
import { ACROSS_STEPS, pivotOf, rodOf, SWING } from "@/src/sim/foes/moonbob"
import type { Foe } from "@/src/sim/foes/foe"
import { launch } from "@/src/sim/shots"
import type { Champion } from "./champion"
import { SOFTNESS } from "./daze"

/** Where they come down: from the middle, 0, to where it is at its highest, 1. */
const STARS = [0.25, 0.68, 1.1]
const FLIGHT_STEPS = 80
const GRAVITY = 0.19
/**
 * At the far end it hangs still, and its cheeks swell. In which step of that it throws back
 * its head, always as long before, and in which it puffs the stars out.
 */
export const SWELLS = { tells: 22, puffs: 34 } as const
/** So far its rays go out of it. */
const RAYS = 74
/** Its mouth is so far ahead of its middle, and so far under it. */
const MOUTH = { ahead: 62, down: 50 }

/** How long its cheeks have been swelling, or 0. */
export const swellingOf = ({ mood, reign }: Foe): number =>
  mood === "strike" ? (reign?.beat ?? 0) : 0

/** It is dizzy for so much longer than others of its kind. */
const LONGER = 50

/**
 * At the far end of its swing it puffs out stars, and they fall on that side. So wait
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
  traits: {
    softness: ({ mood }) => (mood === "rest" ? SOFTNESS : 1),
    // Its rays and its diadem can be hit too, and hurt nobody.
    parts: ({ x, y, width, height }) => [
      {
        box: {
          left: x - width / 2 - RAYS,
          right: x + width / 2 + RAYS,
          top: y - height - RAYS,
          bottom: y + RAYS,
        },
        hurts: false,
      },
    ],
  },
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
      if (!reign || foe.mood !== "strike" || foe.moodSteps !== ACROSS_STEPS)
        return
      if (reign.beat < SWELLS.puffs) {
        reign.beat += 1
        foe.moodSteps -= 1
        return
      }
      reign.beat = 0
      const pivot = pivotOf(foe, run.rooms[run.at].grid)
      const reach = sinOf(SWING) * rodOf(foe, pivot)
      const x = foe.x + foe.facing * MOUTH.ahead
      const y = foe.y - foe.height / 2 + MOUTH.down
      STARS.forEach((far, i) => {
        const steps = FLIGHT_STEPS + i * 10
        launch(run, {
          look: "star",
          size: 34,
          damage: 12,
          gravity: GRAVITY,
          x,
          y,
          vx: (pivot.x + foe.facing * reach * far - x) / steps,
          vy: (foe.homeY - y) / steps - (GRAVITY * steps) / 2,
        })
      })
    },
  },
}
