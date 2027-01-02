import { CELL } from "@/src/sim/grid"
import { alone, inRoom, put, type Scene } from "./stage"

/** A Slipsmith that flings its ball, and one that is sent off on its own oil. */
export const slipsmithFilms: Readonly<Record<string, () => Scene>> = {
  "slipsmith-flings": () =>
    inRoom({
      stage(run) {
        alone(run)
        put(run, "slipsmith", { away: 7, health: 300 }).facing = -1
        run.hero.safeSteps = 9999
      },
      // It is a hero who knows what to do with a ball.
      press: (_, run) => ({
        attack: run.shots.some(
          ({ x, isFriendly }) =>
            !isFriendly && Math.abs(x - run.hero.x) < 2.2 * CELL,
        ),
      }),
      steps: 215,
      skips: 20,
    }),
  "slipsmith-slips": () =>
    inRoom({
      column: 52,
      stage(run) {
        alone(run)
        const smith = put(run, "slipsmith", { away: 2.2, health: 300 })
        smith.facing = -1
      },
      press: (at) => ({ attack: at >= 20 && at < 23 }),
      steps: 200,
    }),
}
