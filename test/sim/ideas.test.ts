import { describe, expect, it } from "vitest"
import { goDeeper } from "@/src/sim/descent"
import { hurtFoe } from "@/src/sim/hurt"
import { type IdeaName, ideasOf } from "@/src/sim/ideas"
import { createGuild, endRun } from "@/src/sim/guild"
import { parts } from "@/src/sim/parts"
import type { RoomName } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import { atBoss, newRun, withIdea } from "./play"

const LORDS = parts.map(({ boss }, part) => ({ boss, part }))
const SEEDS = Array.from({ length: 16 }, (_, i) => i + 1)

/** One of the guild sets out where this lord is, and wins against it or falls. */
const goOut = (
  guild: ReturnType<typeof createGuild>,
  part: number,
  ending: "won" | "fallen",
) => {
  const run = newRun({ part, beaten: guild.beaten })
  run.ending = ending
  endRun(guild, run)
}
/** The way down is open. */
const fallen = (run: Run) =>
  Object.assign(run, { way: { x: 0, y: 0, steps: 0 } })

describe.each(LORDS)("the lord of $boss", ({ boss, part }) => {
  /** What it comes with in many castles. */
  const thoughts = (times: number) =>
    SEEDS.map((seed) => newRun({ seed, part, beaten: { [boss]: times } }).idea)
  const ideas = (times: number) => new Set(thoughts(times).filter(Boolean))

  it("has two ideas", () => expect(new Set(ideasOf(boss)).size).toBe(2))

  it("has none before it was beaten twice", () => {
    for (const times of [0, 1]) expect(ideas(times).size).toBe(0)
  })

  it("comes with one about every second time from there on", () => {
    const many = thoughts(2).filter(Boolean).length
    expect(many).toBeGreaterThan(SEEDS.length / 5)
    expect(many).toBeLessThan((SEEDS.length * 4) / 5)
  })

  it("keeps it after it has won, and has the other after it was beaten", () => {
    const guild = createGuild(1)
    for (const _ of [1, 2]) goOut(guild, part, "won")
    const now = ideas(guild.beaten[boss] ?? 0)
    goOut(guild, part, "fallen")
    expect(ideas(guild.beaten[boss] ?? 0)).toEqual(now)
    goOut(guild, part, "won")
    const next = ideas(guild.beaten[boss] ?? 0)
    expect([now.size, next.size]).toEqual([1, 1])
    expect(new Set([...now, ...next])).toEqual(new Set(ideasOf(boss)))
  })

  it("has the same castle, whether it had an idea or not", () => {
    const [plain, other] = [0, 2].map((times) =>
      newRun({ seed: 3, part, lord: boss, beaten: { [boss]: times } }),
    )
    expect(other.castle).toEqual(plain.castle)
    expect(other.random).toBe(plain.random)
  })

  it("pays a little more for a fight with an idea", () => {
    const goldFor = (idea: IdeaName | null) => {
      const run = withIdea(atBoss(boss, { part }), idea)
      const [foe] = run.rooms[run.at].foes
      foe.safeSteps = 0
      hurtFoe(run, foe, 1e6, 1, { isMighty: true })
      return run.rooms[run.at].loot.reduce((sum, { value }) => sum + value, 0)
    }
    for (const idea of ideasOf(boss)) {
      expect(goldFor(idea)).toBeGreaterThan(goldFor(null))
      expect(goldFor(idea)).toBeLessThan(goldFor(null) * 1.5)
    }
  })
})

describe("the guild counts how often it has beaten a lord", () => {
  const [{ boss, part }] = LORDS

  it("when the run ends with it, but not when the lord wins", () => {
    const guild = createGuild(1)
    goOut(guild, part, "fallen")
    expect(guild.beaten).toEqual({})
    goOut(guild, part, "won")
    expect(guild.beaten).toEqual({ [boss]: 1 })
  })

  it("also when the hero goes further down", () => {
    const guild = createGuild(1)
    const run = goDeeper(fallen(newRun({ part, last: part + 1 })))
    run.ending = "fallen"
    endRun(guild, run)
    expect(guild.beaten).toEqual({ [boss]: 1 })
  })

  it("so that one who goes through all parts meets each with its own", () => {
    const beaten: Partial<Record<RoomName, number>> = {}
    for (const lord of LORDS) beaten[lord.boss] = 2
    const met = new Map(LORDS.map((lord) => [lord.boss, new Set<IdeaName>()]))
    for (const seed of SEEDS) {
      let run = newRun({ seed, part, last: LORDS.at(-1)?.part, beaten })
      // Each part may have another lord than its first.
      const { castle } = run
      const first = castle.rooms[castle.boss].template
      for (const lord of LORDS) {
        expect(run.part).toBe(lord.part)
        if (run.idea) met.get(lord.boss)?.add(run.idea)
        if (run.part < run.last) run = goDeeper(fallen(run))
      }
      expect(run.beaten[first]).toBe((beaten[first] ?? 0) + 1)
    }
    // All of them on the first that it has, in whichever of the castles.
    for (const lord of LORDS) {
      expect([...(met.get(lord.boss) ?? [])]).toEqual([ideasOf(lord.boss)[0]])
    }
  })
})
