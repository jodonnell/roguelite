import { describe, expect, it } from "vitest"
import { goDeeper } from "@/src/sim/descent"
import { hurtFoe } from "@/src/sim/hurt"
import { ideasOf } from "@/src/sim/ideas"
import { createLegacy, endRun } from "@/src/sim/legacy"
import { parts } from "@/src/sim/parts"
import type { RoomName } from "@/src/sim/rooms"
import { atBoss, newRun } from "./play"

const LORD: RoomName = "organLoft"
const PART = parts.findIndex(({ boss }) => boss === LORD)
const SEEDS = Array.from({ length: 24 }, (_, i) => i + 1)

/** What the lord comes with in many castles, once it was beaten so often. */
const thoughtsAfter = (times: number) =>
  SEEDS.map(
    (seed) => newRun({ seed, part: PART, beaten: { [LORD]: times } }).idea,
  )

describe("a lord", () => {
  it("fights as ever until it was beaten twice", () => {
    for (const times of [0, 1]) {
      expect(new Set(thoughtsAfter(times))).toEqual(new Set([null]))
    }
  })

  it("comes with an idea now and then from there on", () => {
    const with_ = thoughtsAfter(2).filter(Boolean).length
    expect(with_).toBeGreaterThan(SEEDS.length / 4)
    expect(with_).toBeLessThan((SEEDS.length * 3) / 4)
  })

  it("keeps to an idea until that is beaten, and then has another", () => {
    const [now, next] = [2, 3].map(
      (times) => new Set(thoughtsAfter(times).filter(Boolean)),
    )
    expect(now.size).toBe(1)
    expect(next.size).toBe(1)
    expect(new Set([...now, ...next]).size).toBe(ideasOf(LORD).length)
  })

  it("has the same castle, whether it had an idea or not", () => {
    const [plain, other] = [0, 2].map((times) =>
      newRun({ seed: 3, part: PART, beaten: { [LORD]: times } }),
    )
    expect(other.castle).toEqual(plain.castle)
    expect(other.random).toBe(plain.random)
  })

  it("pays a little more for a fight with an idea", () => {
    const goldFor = (idea: "rope" | null) => {
      const run = atBoss(LORD)
      run.idea = idea
      const [foe] = run.rooms[run.at].foes
      foe.safeSteps = 0
      hurtFoe(run, foe, 1e6, 1, { isMighty: true })
      return run.rooms[run.at].loot.reduce((sum, { value }) => sum + value, 0)
    }
    expect(goldFor("rope")).toBeGreaterThan(goldFor(null))
    expect(goldFor("rope")).toBeLessThan(goldFor(null) * 1.5)
  })
})

describe("the family counts how often it has beaten a lord", () => {
  it("when the run ends with it", () => {
    const legacy = createLegacy(1)
    for (const times of [1, 2]) {
      const run = newRun({ part: PART, beaten: legacy.beaten })
      run.ending = "won"
      endRun(legacy, run)
      expect(legacy.beaten[LORD]).toBe(times)
    }
  })

  it("also when the hero falls further down", () => {
    const legacy = createLegacy(1)
    const before = newRun({ part: PART, last: PART + 1 })
    before.way = { x: 0, y: 0, steps: 0 } as unknown as typeof before.way
    const run = goDeeper(before)
    run.ending = "fallen"
    endRun(legacy, run)
    expect(legacy.beaten).toEqual({ [LORD]: 1 })
  })

  it("but not when the lord wins", () => {
    const legacy = createLegacy(1)
    const run = newRun({ part: PART })
    run.ending = "fallen"
    endRun(legacy, run)
    expect(legacy.beaten).toEqual({})
  })
})
