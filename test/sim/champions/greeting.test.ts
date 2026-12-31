import { describe, expect, it } from "vitest"
import { champions } from "@/src/sim/champions"
import { HAIL, HAIL_STEPS } from "@/src/sim/champions/champion"
import type { FoeName } from "@/src/sim/foes"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { sendHome } from "@/src/sim/stepFoes"
import { play } from "../play"
import { meet } from "./arena"

const hails = (run: Run, steps: number) =>
  play(run, {}, steps).filter(({ type }) => type === "hails").length

describe.each(Object.keys(champions) as FoeName[])(
  "a champion of the kind %s",
  (kind) => {
    it("lifts its crown to the hero, once, before it begins anything", () => {
      const { run, foe } = meet(kind)
      expect(hails(run, 1)).toBe(1)
      play(run, {}, HAIL_STEPS - 2)
      expect([foe.mood, foe.attack]).toEqual(["idle", HAIL])
      run.hero.safeSteps = 1e6
      expect(hails(run, 200)).toBe(0)
      expect(foe.attack).not.toBe(HAIL)
    })

    it("has something short to say", () => {
      const { greeting = "" } = champions[kind] ?? {}
      expect(greeting).not.toBe("")
      expect(greeting.length).toBeLessThan(42)
    })
  },
)

describe("a champion that greets the hero", () => {
  it("leaves off as soon as it is hit", () => {
    const { run, foe } = meet("candleback")
    play(run, {}, 5)
    hurtFoe(run, foe, 1, 1)
    play(run, {}, HAIL_STEPS / 2)
    expect(foe.attack).not.toBe(HAIL)
  })

  it("does so only once, also if the hero comes back", () => {
    const { run } = meet("candleback")
    const room = run.rooms[run.at]
    play(run, {}, 5)
    room.foes = sendHome(room.foes)
    expect(hails(run, 60)).toBe(0)
  })
})
