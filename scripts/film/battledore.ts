import type { Input } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"
import { alone, inRoom, put, type Scene } from "./stage"

/*
 * A Battledore at play under its own roof: `npm run film battledore`.
 */

const LOFT = {
  room: "atticBeams",
  floor: 16,
  column: 36,
  steps: 330,
  skips: 20,
} as const

const fight = (
  stage: (run: Run) => void,
  press?: (at: number, run: Run) => Partial<Input>,
): Scene =>
  inRoom({
    ...LOFT,
    stage(run) {
      alone(run)
      run.heir = { ...run.heir, quirk: "storyteller" }
      run.hero.safeSteps = 999
      stage(run)
    },
    press,
  })

/** The hero strikes as soon as the chick is near. */
const hitsBack = (_: number, { hero, shots, stats, step }: Run) => ({
  attack:
    step % 4 < 2 &&
    shots.some(
      ({ x, isDown }) => !isDown && Math.abs(x - hero.x) < stats.reach,
    ),
})

export const battledoreFilms: Readonly<Record<string, () => Scene>> = {
  "battledore-serves": () =>
    fight((run) => {
      put(run, "battledore", { away: 6, up: 1, health: 99 })
    }),
  "battledore-answered": () =>
    fight((run) => {
      put(run, "battledore", { away: 6, up: 1, health: 99 })
    }, hitsBack),
  "battledore-idles": () =>
    inRoom({
      ...LOFT,
      stage(run) {
        alone(run)
        put(run, "battledore", { away: 5, up: 1 })
      },
      // It never gets so far as to serve.
      after: (at, run) => {
        const [foe] = run.rooms[run.at].foes
        Object.assign(foe, { mood: "idle", attack: "", moodSteps: at })
        Object.assign(run.hero, { safeSteps: 9 })
      },
    }),
  "battledore-dozes": () =>
    fight((run) => {
      put(run, "battledore", { away: 5, up: 1 }).isAsleep = true
    }),
  "battledore-doubles": () =>
    fight((run) => {
      put(run, "battledore", { away: -5, up: 1, health: 99 })
      put(run, "battledore", { away: 5, up: 1, health: 99 })
    }),
  "battledore-crowd": () =>
    fight((run) => {
      for (const away of [-6, 5, 7, 9])
        put(run, "battledore", { away, up: 1, health: 99 })
    }),
}
