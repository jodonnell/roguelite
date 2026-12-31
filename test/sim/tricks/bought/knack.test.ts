import { describe, expect, it } from "vitest"
import { hurtFoe } from "@/src/sim/hurt"
import type { BlowKind } from "@/src/sim/heroes/knacks/knack"
import type { Run } from "@/src/sim/state"
import { play } from "@/test/sim/play"
import { doneBy, foesOf, wearing } from "@/test/sim/tricks/wearing"

const HEALTH = 10_000
const sturdy = (run: Run) => {
  const foes = [...foesOf(run)]
  for (const foe of foes) foe.health = HEALTH
  return foes
}
const strike = (run: Run, foe = foesOf(run)[0], kind: BlowKind = "knack") => {
  const { health } = foe
  hurtFoe(run, foe, 10, 1, { kind, isLight: true })
  return health - foe.health
}

describe("the helping hand", () => {
  const FLOOR = "#.@.c......c...#"
  const start = (level: number) => {
    const run = wearing("helpingHand", { level, floor: FLOOR })
    return { run, foes: sturdy(run) }
  }
  /** In how many steps it comes again to a hero who never stops. */
  const waitFor = (level: number) => {
    const { run, foes } = start(level)
    strike(run, foes[0])
    play(run, {}, 1)
    for (let step = 1; step < 200; step += 1) {
      for (const foe of foes) foe.health = HEALTH
      strike(run, foes[0])
      if (doneBy(run.events, "helpingHand").includes("comes")) return step
      // Each hit has all stand still for a moment.
      play(run, {}, 30)
    }
    return Infinity
  }

  it("sweeps through all foes at the first hit of the knack, and of nothing else", () => {
    const { run, foes } = start(1)
    strike(run, foes[0], "swing")
    play(run, {}, 90)
    expect(foes[1].health).toBe(HEALTH)
    strike(run, foes[0])
    play(run, {}, 90)
    expect(foes[1].health).toBeLessThan(HEALTH)
  })

  it("rests less at each level, but always for a while", () => {
    expect(waitFor(3)).toBeGreaterThan(5)
    expect(waitFor(2)).toBeGreaterThan(waitFor(3))
    expect(waitFor(1)).toBeGreaterThan(waitFor(2))
  })

  it("comes back at last", () => {
    const sweeps = (level: number) => {
      const { run, foes } = start(level)
      strike(run, foes[0])
      return doneBy(play(run, {}, 220), "helpingHand").length
    }
    expect(sweeps(3)).toBeGreaterThan(sweeps(2))
  })
})
