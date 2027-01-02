import { crown } from "@/src/sim/champions/crown"
import type { Run } from "@/src/sim/state"
import { alone, inRoom, put, type Scene, type Take } from "./stage"

/*
 * An Omnibus at work, seen in motion: `npm run film omnibus`.
 */

const fight = (
  stage: (run: Run) => void,
  { steps = 300, ...more }: Pick<Take, "press" | "steps" | "after"> = {},
): Scene =>
  inRoom({
    ...more,
    steps,
    skips: 30,
    stage(run) {
      alone(run)
      run.heir = { ...run.heir, quirk: "storyteller" }
      run.hero.safeSteps = 9999
      stage(run)
    },
  })

const meet = (run: Run, away: number) =>
  Object.assign(put(run, "omnibus", { away, health: 999 }), { facing: -1 })

export const omnibusFilms: Readonly<Record<string, () => Scene>> = {
  "omnibus-bites": () => fight((run) => meet(run, 5)),
  /** It walks up, and then somebody gets behind it. */
  "omnibus-turns": () =>
    fight((run) => meet(run, 9), {
      press: (at) => ({ right: at > 90 && at < 172 }),
      steps: 420,
    }),
  /** Nobody is near enough, so it minds its own affairs. */
  "omnibus-alone": () =>
    fight((run) => meet(run, 3), {
      steps: 560,
      after: (at, run) => {
        const [foe] = run.rooms[run.at].foes
        Object.assign(foe, { mood: "idle", moodSteps: at + 60 })
      },
    }),
  "omnibus-crowned": () => fight((run) => crown(meet(run, 5)), { steps: 560 }),
  "omnibus-crowd": () =>
    fight((run) => {
      for (const away of [-10, -5, 5, 10]) meet(run, away)
    }),
}
