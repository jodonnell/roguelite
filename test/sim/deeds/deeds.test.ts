import { describe, expect, it } from "vitest"
import { type CandleName, candleNames } from "@/src/sim/candles"
import { type DeedName, deedNames, deedOf, isFolly } from "@/src/sim/deeds"
import { chronicle, stepDeeds } from "@/src/sim/deeds/stepDeeds"
import { enterRoom } from "@/src/sim/doors"
import { drawRingers } from "@/src/sim/ringers"
import { statsOf } from "@/test/sim/grown"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { createLegacy } from "@/src/sim/legacy"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import type { Run } from "@/src/sim/state"
import { addFoe, litRun } from "../candles/lit"
import { atBoss, newRun, play } from "../play"
import { fellFoe, hurt } from "./fell"

/** Whether something has just become a deed. */
const isDone = (run: Run, name: DeedName) => run.deeds.done.includes(name)

const winAtBoss = (change: (run: Run) => void = () => {}) => {
  const run = atBoss("bellChamber")
  change(run)
  fellFoe(run, run.rooms[run.at].foes[0])
  return run
}

describe("the deeds", () => {
  it("are a few besides the wins, some of them funny, and each has a name of its own", () => {
    const wins = Object.keys(heroes).length
    expect(deedNames.length - wins).toBeLessThanOrEqual(21)
    expect(deedNames.filter(isFolly).length).toBeGreaterThanOrEqual(4)
    const names = deedNames.map((name) => deedOf(name).name)
    expect(new Set(names).size).toBe(names.length)
  })

  it("can all be done, in a run or by a family", () => {
    for (const name of deedNames) {
      const { inRun, inFamily } = deedOf(name)
      expect(!!inRun !== !!inFamily).toBe(true)
    }
  })

  it("have one for a win with each hero", () => {
    for (const hero of Object.keys(heroes) as HeroName[]) {
      const run = winAtBoss((it) => {
        it.ringer = { ...it.ringer, hero }
      })
      expect(isDone(run, `${hero}Won`)).toBe(true)
      const others = run.deeds.done.filter((name) => name.endsWith("Won"))
      expect(others).toHaveLength(1)
    }
  })

  it("are told once, and not again if they are known", () => {
    const run = winAtBoss()
    expect(run.events.some(({ type }) => type === "deed")).toBe(true)
    const again = winAtBoss((it) => {
      it.deeds.known = run.deeds.done
    })
    expect(again.deeds.done).toEqual([])
  })
})

describe("what a lord has to do with", () => {
  it("counts whether the hero was hurt in its hall", () => {
    expect(isDone(winAtBoss(), "notAScratch")).toBe(true)
    const scratched = winAtBoss((run) => {
      hurt(run, 5)
    })
    expect(isDone(scratched, "notAScratch")).toBe(false)
  })

  it("remembers a hero that nearly did it, and one that barely did", () => {
    const barely = winAtBoss((run) => {
      run.hero.health = 1
    })
    expect(isDone(barely, "byAThread")).toBe(true)
    const nearly = atBoss("bellChamber")
    nearly.rooms[nearly.at].foes[0].health = 5
    play(nearly, {}, 2)
    hurt(nearly, 1e4)
    expect(isDone(nearly, "soClose")).toBe(true)
  })
})

describe("what is done with candles", () => {
  const winWith = (candles: readonly CandleName[]) =>
    winAtBoss((run) => {
      run.candles.lit = candles
    })

  it("counts how many burnt at a win", () => {
    expect(isDone(winWith([]), "firstLight")).toBe(false)
    expect(isDone(winWith(["timidTaper"]), "firstLight")).toBe(true)
    expect(isDone(winWith(["timidTaper"]), "goodNight")).toBe(false)
    expect(isDone(winWith(candleNames), "goodNight")).toBe(true)
  })
})

describe("the follies", () => {
  it("see who stands still for too long", () => {
    const run = litRun()
    addFoe(run, "candleback", -850).stunSteps = 1e6
    play(run, {}, 50 * STEPS_PER_SECOND)
    expect(isDone(run, "stillLife")).toBe(false)
    play(run, {}, 11 * STEPS_PER_SECOND)
    expect(isDone(run, "stillLife")).toBe(true)
  })

  it("see who goes to and fro through a door", () => {
    const run = newRun()
    for (const room of run.rooms) room.foes = []
    const start = run.at
    const [{ to, by, door }] = run.castle.rooms[start].exits
    for (let i = 0; i < 4; i += 1) {
      enterRoom(run, to, by)
      play(run, {}, 1)
      enterRoom(run, start, door)
      play(run, {}, 1)
    }
    play(run, {}, STEPS_PER_SECOND)
    expect(isDone(run, "whatWasIt")).toBe(true)
  })

  it("tell who was thrown about by the great scales", () => {
    const run = newRun()
    const thrown = () => {
      const { x, y } = run.hero
      run.events = [
        { type: "antic", foe: "hundredwight", what: "flings", x, y },
      ]
      stepDeeds(run)
    }
    thrown()
    expect(isDone(run, "lightLunch")).toBe(false)
    for (let i = 0; i < 20; i += 1) thrown()
    expect(isDone(run, "lightLunch")).toBe(true)
  })

  it("see who falls right at the start", () => {
    const run = newRun()
    hurt(run, 1e4)
    expect(isDone(run, "shortReign")).toBe(true)
    expect(isDone(run, "stillLife")).toBe(false)
  })
})

describe("the chronicle", () => {
  it("writes each deed down once, and pays for it once", () => {
    const legacy = createLegacy(1)
    expect(chronicle(legacy, ["returnToSender"])).toEqual(["returnToSender"])
    const { gold } = legacy
    expect(gold).toBeGreaterThan(0)
    expect(chronicle(legacy, ["returnToSender"])).toEqual([])
    expect(legacy.gold).toBe(gold)
  })

  it("sees what takes a whole family", () => {
    const legacy = createLegacy(1)
    expect(chronicle(legacy)).toEqual([])
    const day = { day: "2031-04-09", steps: 1, rooms: 1, of: 1, tries: 1 }
    legacy.days.push({ ...day, hasWon: true })
    expect(chronicle(legacy)).toEqual(["todaysCastle"])
  })

  it("names children after deeds, and makes ringers a little better", () => {
    const names = (deeds: DeedName[]) =>
      Array.from({ length: 200 }, (_, random) =>
        drawRingers({ random }, undefined, deeds).map(({ name }) => name),
      ).flat()
    const isOops = (name: string) => name.startsWith("Oops ")
    expect(names([]).some(isOops)).toBe(false)
    expect(names(["shortReign"]).some(isOops)).toBe(true)
    const [ringer] = drawRingers({ random: 1 })
    const plain = statsOf(ringer, {})
    const better = statsOf(
      ringer,
      {},
      { deeds: ["byAThread", "returnToSender"] },
    )
    expect(better.health).toBeGreaterThan(plain.health)
    expect({ ...better, health: plain.health }).toEqual(plain)
  })

  it("never makes them so much better that castles get easy", () => {
    for (const hero of Object.keys(heroes) as HeroName[]) {
      const ringer = { name: "Wren", hero, quirk: "storyteller" } as const
      const plain = statsOf(ringer, {})
      const all = statsOf(ringer, {}, { deeds: deedNames })
      for (const stat of ["damage", "speed", "goldShare"] as const) {
        expect(all[stat] / plain[stat]).toBeLessThan(1.35)
      }
      // As much is added for the frail as for the sturdy, as by an upgrade.
      const fed = statsOf(ringer, { porridge: 4 })
      expect(all.health).toBeLessThan(fed.health)
    }
  })
})
