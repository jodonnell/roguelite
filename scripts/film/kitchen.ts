import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { alone, inRoom, put, type Scene } from "./stage"

/* The two that live below stairs only. */

/** The two that live below stairs only, at work in the kitchen that sank. */
const KITCHEN = { room: "sunkenKitchen", floor: 34, column: 14 } as const

/** Nobody naps in these. */
const awake = (run: Run) => {
  run.ringer = { ...run.ringer, quirk: "storyteller" }
}

export const belowStairs: Readonly<Record<string, () => Scene>> = {
  "stove-slammed": () =>
    inRoom({
      ...KITCHEN,
      stage(run) {
        alone(run)
        awake(run)
        put(run, "inglecrook", { away: 7, health: 44 })
      },
      // It lets itself be drawn, and strikes just before it is there.
      press: (_, run) => {
        const [stove] = run.rooms[run.at].foes
        const isThere = !!stove && stove.x - run.hero.x < 2.5 * CELL
        return { attack: isThere && run.step % 6 < 3 }
      },
      steps: 220,
      skips: 40,
    }),
  "stove-choked": () =>
    inRoom({
      ...KITCHEN,
      stage(run) {
        alone(run)
        awake(run)
        put(run, "sloshpot", { away: -5, health: 20 })
        put(run, "inglecrook", { away: 6, health: 44 })
        run.hero.safeSteps = 600
      },
      press: (at) => ({ left: at > 60 && at < 75, jump: at > 82 && at < 92 }),
      steps: 330,
      skips: 70,
    }),
  "egg-led": () =>
    inRoom({
      ...KITCHEN,
      stage(run) {
        alone(run)
        awake(run)
        put(run, "candleback", { away: 2.5, health: 90 }).dazedSteps = 400
        put(run, "yolkel", { away: 7, health: 34 })
        run.hero.safeSteps = 400
      },
      press: (at) => ({
        jump: at > 50 && at < 62,
        right: at > 50 && at < 66,
        left: at > 92 && at < 118,
      }),
      steps: 170,
      skips: 40,
    }),
}
