import { describe, expect, it } from "vitest"
import type { HandsName } from "./hands"
import { isRepeatable, tryRun } from "./tryRun"

/*
 * Plays many runs, and looks for what must never be. For more of them:
 *
 *   SOAK=300 FROM=1000 npx vitest run test/tester
 */
const RUNS = Number(process.env.SOAK ?? 12)
const FROM = Number(process.env.FROM ?? 1)
const MINUTE = 60 * 60

const MINUTES: Record<HandsName, number> = {
  expert: process.env.SOAK ? 25 : 0.5,
  random: 2,
  mashing: 2,
  wandering: process.env.SOAK ? 10 : 2,
}

/** The runs take a while, so each of this many files plays its share of them. */
const FILES = 3

/** Plays the runs that are for this file, from 0 on. The files run at once. */
export const soak = (file: number) => {
  const seeds = Array.from({ length: RUNS }, (_, i) => FROM + i).filter(
    (_, i) => i % FILES === file,
  )
  describe.each(Object.keys(MINUTES) as HandsName[])("%s hands", (hands) => {
    const found = new Map<string, string[]>()
    const seen = new Set<string>()
    let ends = 0

    // Each run has its own time, as some take much longer than others.
    it.each(seeds)(
      "find nothing that is wrong in run %i",
      { timeout: 600_000 },
      (seed) => {
        const trial = { seed, hands, steps: MINUTES[hands] * MINUTE }
        const tried = tryRun(trial)
        const troubles = tried.troubles.map(({ what, step }) => ({
          what,
          step,
        }))
        if (!isRepeatable(trial, tried)) {
          troubles.push({ what: "another run from the same", step: 0 })
        }
        for (const { what, step } of troubles) {
          const when = `seed ${seed}, step ${step}`
          found.set(what, [...(found.get(what) ?? []), when])
        }
        tried.run.rooms.forEach(({ isVisited }, room) => {
          if (isVisited) seen.add(tried.run.castle.rooms[room].template)
        })
        if (tried.run.ending) ends += 1
        expect(troubles).toEqual([])
      },
    )

    it.runIf(process.env.SOAK)("tell what was found in all of them", () => {
      const all = [...found].map(
        ([what, when]) => `${when.length}x ${what}: ${when.slice(0, 3)}`,
      )
      console.log(
        `${hands}: ${ends}/${seeds.length} ended, ${seen.size} rooms`,
        all,
      )
    })
  })
}
