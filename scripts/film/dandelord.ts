import { crown } from "@/src/sim/champions/crown"
import type { Run } from "@/src/sim/state"
import { alone, inRoom, put, type Press, type Scene } from "./stage"

/*
 * A Dandelord in the fights that it is made for: `npm run film dandelord`.
 */

const fight = (
  stage: (run: Run) => void,
  { press, steps = 320 }: { press?: Press; steps?: number } = {},
): Scene =>
  inRoom({
    stage(run) {
      alone(run)
      run.heir = { ...run.heir, quirk: "storyteller" }
      run.hero.safeSteps = 9999
      stage(run)
    },
    press,
    steps,
    skips: 20,
  })

export const dandelordFilms: Readonly<Record<string, () => Scene>> = {
  "dandelord-puffs": () =>
    fight((run) => {
      put(run, "dandelord", { away: 5, up: 1, health: 99 })
    }),
  /** It turns as the hero runs by below it, and preens as it is looked at. */
  "dandelord-passed": () =>
    fight(
      (run) => {
        put(run, "dandelord", { away: 5, up: 1.6, health: 99 })
      },
      { press: (at) => ({ right: at > 40 && at < 110 }), steps: 220 },
    ),
  "dandelord-blown": () =>
    fight(
      (run) => {
        put(run, "dandelord", { away: 2, up: 0.5, health: 99 })
      },
      { press: (at) => ({ attack: at > 50 && at < 54 }), steps: 200 },
    ),
  "dandelord-crowned": () =>
    fight(
      (run) => {
        crown(put(run, "dandelord", { away: 5, up: 3 }))
      },
      { steps: 420 },
    ),
  "dandelord-crowd": () =>
    fight((run) => {
      for (const [away, up] of [
        [-7, 1],
        [-4, 4],
        [4, 1],
        [7, 4],
        [10, 1],
      ])
        put(run, "dandelord", { away, up, health: 99 })
    }),
}
