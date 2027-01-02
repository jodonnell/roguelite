import { crown } from "@/src/sim/champions/crown"
import type { Run } from "@/src/sim/state"
import { alone, inRoom, type Press, put, type Scene } from "./stage"

/*
 * A Biter at work: `npm run film biter-`.
 */

const fight = (
  stage: (run: Run) => void,
  { press, steps = 260 }: { press?: Press; steps?: number } = {},
): Scene =>
  inRoom({
    column: 38,
    stage(run) {
      alone(run)
      run.heir = { ...run.heir, quirk: "storyteller" }
      stage(run)
    },
    press,
    steps,
    skips: 20,
  })

/** The hero steps aside as it lets go. */
const stepsAside: Press = (_, run) => {
  const [book] = run.rooms[run.at].foes
  const isDue = book.mood === "strike"
  return { left: isDue && book.facing > 0, right: isDue && book.facing < 0 }
}

export const biterFilms: Readonly<Record<string, () => Scene>> = {
  "biter-dives": () =>
    fight(
      (run) => {
        run.hero.safeSteps = 9999
        put(run, "biter", { away: 4, up: 4, health: 99 })
      },
      { press: stepsAside },
    ),
  "biter-misses": () =>
    fight(
      (run) => {
        run.hero.safeSteps = 9999
        put(run, "biter", { away: 7, up: 0.4, health: 99 })
      },
      // It goes right over who jumps, and bites the air.
      {
        press: (_, run) => ({
          jump: run.rooms[run.at].foes[0].mood === "windup",
        }),
      },
    ),
  "biter-waits": () =>
    fight((run) => {
      put(run, "biter", { away: 7, up: 3, health: 99 })
    }),
  "biter-crowned": () =>
    fight(
      (run) => {
        run.hero.safeSteps = 9999
        crown(put(run, "biter", { away: 5, up: 4 }))
      },
      { steps: 420 },
    ),
  "biter-crowd": () =>
    fight((run) => {
      run.hero.safeSteps = 9999
      for (const away of [-6, -3, 4, 7, 10])
        put(run, "biter", { away, up: 4, health: 99 })
    }),
}
