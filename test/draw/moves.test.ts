import { createPoser } from "@/src/draw/pose"
import { aimOf, standing } from "@/src/draw/heroes/moves"
import { swingPhase } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"
import { play, runIn } from "@/test/sim/play"

const FLOOR = `
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
.........@......................
################################
################################
`

const clock = { time: 0, stride: 0, sinceSlam: 1000 }

/** Follows the hero's pose, one step of the game after the other. */
const createFollower = (run: Run) => {
  const poser = createPoser(standing)
  let pose = poser(aimOf(run, clock))
  return {
    step(keys: Parameters<typeof play>[1]) {
      play(run, keys, 1)
      pose = poser(aimOf(run, clock))
    },
    pose: () => pose,
  }
}

const phaseOf = ({ hero, stats }: Run) => swingPhase(hero, stats)

/** Goes on until the swing is in this phase, or over. */
const follow = (
  run: Run,
  { step }: ReturnType<typeof createFollower>,
  phase: ReturnType<typeof phaseOf>,
) => {
  for (let i = 0; phaseOf(run) !== phase; i += 1) {
    if (i > 100) throw new Error("It never came to that")
    step({})
  }
}

describe("a swing", () => {
  // A blow that lands stops everything in this step, so it is seen for longest.
  it.each([1, 5, 13])(
    "is drawn back, and is in front in the first step that cuts, with %i steps to wind up",
    (windup) => {
      const run = runIn(FLOOR, { stats: { windup } })
      const follower = createFollower(run)
      const ahead = () => {
        const { weaponTurn, lean, bodyTurn } = follower.pose()
        return Math.cos(weaponTurn + lean + bodyTurn)
      }

      follower.step({ attack: true })
      if (windup > 1) {
        while (run.hero.moveSteps < windup - 1) follower.step({})
        expect(ahead()).toBeLessThan(0)
      }
      follow(run, follower, "active")
      expect(ahead()).toBeGreaterThan(0.6)

      // The next one comes the other way.
      follow(run, follower, null)
      follower.step({ attack: true })
      follow(run, follower, "active")
      expect(ahead()).toBeGreaterThan(0.6)
    },
  )
})
