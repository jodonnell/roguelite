import { describe, expect, it } from "vitest"
import {
  type CandleName,
  candleNames,
  candles,
  richesOf,
} from "@/src/sim/candles"
import { hurtFoe, hurtHero, stingFoe } from "@/src/sim/hurt"
import { rooms } from "@/src/sim/rooms"
import { statsOf } from "@/test/sim/grown"
import { startRun } from "@/src/sim/run"
import { createFoe } from "@/src/sim/stepFoes"

const heir = { name: "Wren", hero: "miller", quirk: "storyteller" } as const
const start = (lit: readonly CandleName[]) =>
  startRun({
    random: 7,
    heir,
    stats: statsOf(heir, {}),
    color: 0,
    candles: lit,
  })

describe("the candles", () => {
  it("are ten, and each says what it does in one line", () => {
    expect(candleNames).toHaveLength(10)
    for (const name of candleNames) {
      expect(candles[name].rule.length).toBeGreaterThan(20)
      expect(candles[name].rule.length).toBeLessThan(110)
    }
  })

  it("let everything hit harder, the more of them burn", () => {
    const lostWith = (count: number) => {
      const run = start(candleNames.slice(0, count))
      hurtHero(run, 20, run.hero.x + 1)
      return run.stats.health - run.hero.health
    }
    expect(lostWith(0)).toBe(Math.ceil(20 * start([]).stats.tender))
    expect(lostWith(5)).toBeGreaterThan(lostWith(1))
    expect(lostWith(10)).toBeGreaterThan(lostWith(5))
  })

  it.each([
    ["blow", hurtFoe],
    ["sting", stingFoe],
  ] as const)("let foes stand more of each %s", (_, hurt) => {
    const lostWith = (count: number) => {
      const run = start(candleNames.slice(0, count))
      const foe = createFoe("eiderdowager", 99, 0, 0)
      foe.safeSteps = 0
      const { health } = foe
      hurt(run, foe, 20, 1)
      return health - foe.health
    }
    expect(lostWith(5)).toBeLessThan(lostWith(0))
    expect(lostWith(10)).toBeLessThan(lostWith(5))
  })

  it("make a castle richer, the more of them burn", () => {
    const worth = candleNames.map((_, i) => richesOf(candleNames.slice(0, i)))
    expect(worth[0]).toBe(1)
    worth.forEach((value, i) => {
      if (i > 0) expect(value).toBeGreaterThan(worth[i - 1])
    })
    const [plain, lit] = [start([]), start(["timidTaper", "lastWord"])]
    lit.rooms.forEach(({ riches }, room) => {
      // What is behind a wall belongs to its secret.
      if (rooms[lit.castle.rooms[room].template].kind === "hidden") return
      const richer = richesOf(["timidTaper", "lastWord"])
      expect(riches).toBeCloseTo(plain.rooms[room].riches * richer)
    })
  })

  it("don't change which castle it is, unless more of it wakes", () => {
    const others = candleNames.filter(
      (name) => name !== "lodger" && name !== "fullHouse",
    )
    const [plain, lit] = [start([]), start(others)]
    expect(lit.castle).toEqual(plain.castle)
    expect(lit.rooms.map(({ foes }) => foes)).toEqual(
      plain.rooms.map(({ foes }) => foes),
    )
  })
})
