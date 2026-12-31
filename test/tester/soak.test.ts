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
  expert: process.env.SOAK ? 25 : 1,
  random: 2,
  mashing: 2,
  wandering: process.env.SOAK ? 10 : 2,
}

describe.each(Object.keys(MINUTES) as HandsName[])("%s hands", (hands) => {
  it("find nothing that is wrong", { timeout: 600_000 }, () => {
    const found = new Map<string, string[]>()
    const seen = new Set<string>()
    let ends = 0
    for (let seed = FROM; seed < FROM + RUNS; seed += 1) {
      const trial = { seed, hands, steps: MINUTES[hands] * MINUTE }
      const tried = tryRun(trial)
      const troubles = tried.troubles.map(({ what, step }) => ({
        what,
        when: `seed ${seed}, step ${step}`,
      }))
      if (!isRepeatable(trial, tried)) {
        troubles.push({ what: "another run from the same", when: `${seed}` })
      }
      for (const { what, when } of troubles) {
        found.set(what, [...(found.get(what) ?? []), when])
      }
      tried.run.rooms.forEach(({ isVisited }, room) => {
        if (isVisited) seen.add(tried.run.castle.rooms[room].template)
      })
      if (tried.run.ending) ends += 1
    }
    if (process.env.SOAK) {
      const all = [...found].map(
        ([what, when]) => `${when.length}x ${what}: ${when.slice(0, 3)}`,
      )
      console.log(`${hands}: ${ends}/${RUNS} ended, ${seen.size} rooms`, all)
    }
    expect(Object.fromEntries(found)).toEqual({})
  })
})
