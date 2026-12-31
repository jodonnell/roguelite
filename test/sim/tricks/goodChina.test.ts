import { describe, expect, it } from "vitest"
import { statsOf } from "@/src/sim/heirs"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "@/test/sim/play"
import { roomWith, strikeAt } from "@/test/sim/furniture/roomWith"
import { doneBy, foesOf, isFree, wearing } from "./wearing"

const heir = { name: "Wren", hero: "bellguard", quirk: "storyteller" } as const
const swing = (run: Run) => [
  ...play(run, { attack: true }, 1),
  ...playUntil(run, isFree),
]

describe("mother's good china", () => {
  const smash = (level: number, floor = "#......@.o...c.#") => {
    const run = wearing("goodChina", { level, floor })
    const foes = [...foesOf(run)]
    for (const foe of foes) foe.health = 1000
    const events = swing(run)
    const { length } = run.shots
    events.push(...playUntil(run, ({ shots }) => shots.length === 0))
    return { lost: foes.map(({ health }) => 1000 - health), length, events }
  }

  it("has the shards of a jar fly at the foes behind it", () => {
    expect(smash(0).lost).toEqual([0])
    expect(smash(1).lost[0]).toBeGreaterThan(0)
    expect(doneBy(smash(1).events, "goodChina")).toEqual(["smash"])
  })

  it("has more of them, and splinters off furniture, from the second", () => {
    expect(smash(2).length).toBeGreaterThan(smash(1).length)
    const strike = (level: number) => {
      const run = roomWith("twinBells", { 6: "1" })
      run.stats = statsOf(heir, { goodChina: level })
      strikeAt(run)
      return doneBy(run.events, "goodChina")
    }
    expect(strike(1)).toEqual([])
    expect(strike(2).length).toBeGreaterThan(0)
  })

  it("sends them to both sides and through everyone, at the last level", () => {
    const FLOOR = "#..c...@.o.c.c.#"
    const { lost } = smash(3, FLOOR)
    expect(lost.filter((one) => one > 0)).toHaveLength(3)
    expect(smash(2, FLOOR).lost.filter((one) => one > 0)).toHaveLength(1)
  })

  it("doesn't break the next jar with the shards of the last", () => {
    const run = wearing("goodChina", { level: 3, floor: "#......@.o...o.#" })
    swing(run)
    play(run, {}, 60)
    expect(run.rooms[run.at].props).toHaveLength(1)
  })
})
