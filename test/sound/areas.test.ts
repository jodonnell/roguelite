import { describe, expect, it } from "vitest"
import type { Screen } from "@/src/session/game"
import type { FoeName } from "@/src/sim/foes"
import { parts } from "@/src/sim/parts"
import { createFoe } from "@/src/sim/stepFoes"
import { areas } from "@/src/sound/areas"
import { airOf, pickOther } from "@/src/sound/areas/air"
import { newRun } from "../sim/play"
import { listenIn } from "./listenIn"

const screenWith = (foe?: FoeName) => {
  const run = newRun()
  const { x, y } = run.hero
  run.rooms[run.at].foes = foe ? [createFoe(foe, 900, x + 100, y)] : []
  return { name: "run", run, isPaused: false, bought: [] } as const
}

describe("the air of an area", () => {
  it("is there for each part of the castle", () => {
    expect(areas).toHaveLength(parts.length)
  })

  it("is heard in full as long as nobody fights", () => {
    expect(airOf(screenWith())).toMatchObject({ loud: 1, isCalm: true })
  })

  it("goes down in a fight, and nothing small is heard of it", () => {
    const air = airOf(screenWith("sloshpot"))
    expect(air?.isCalm).toBe(false)
    expect(air?.loud).toBeLessThan(0.5)
  })

  it("leaves the hall to a lord, and the end to the music", () => {
    expect(airOf(screenWith("tollcrab"))).toBeNull()
    const over = screenWith()
    over.run.ending = "fallen"
    expect(airOf(over)).toBeNull()
    expect(airOf({ name: "title" } as Screen)).toBeNull()
  })

  it("never does the same small thing twice in a row", () => {
    for (const { happenings } of areas) {
      let last = pickOther(happenings, null)
      for (let i = 0; i < 50; i += 1) {
        const next = pickOther(happenings, last)
        expect(next).not.toBe(last)
        last = next
      }
    }
  })
})

const small = areas.flatMap(({ happenings }, part) =>
  happenings.map(({ play }, i) => ({ name: `${part + 1}.${i + 1}`, play })),
)
/** Two alone may be the same by chance, as when one far bell rings. */
const TIMES = 12
it.each(small)("isn't always the same: $name", ({ play }) => {
  const heard = Array.from({ length: TIMES }, () => {
    const ears = listenIn()
    play(ears.synth)
    return ears
  })
  for (const { ends } of heard) expect(ends.length).toBeGreaterThan(0)
  const different = new Set(heard.map(({ pitches }) => pitches.join()))
  expect(different.size).toBeGreaterThan(1)
})
