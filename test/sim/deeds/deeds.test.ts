import { describe, expect, it } from "vitest"
import type { CandleName } from "@/src/sim/candles"
import { type DeedName, deedNames, deedOf, isFolly } from "@/src/sim/deeds"
import { chronicle, stepDeeds } from "@/src/sim/deeds/stepDeeds"
import { enterRoom } from "@/src/sim/doors"
import { drawHeirs, statsOf } from "@/src/sim/heirs"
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
  it("are about forty, a third of them funny, and each has a name of its own", () => {
    expect(deedNames.length).toBeGreaterThanOrEqual(40)
    const follies = deedNames.filter(isFolly).length
    expect(Math.abs(follies / deedNames.length - 1 / 3)).toBeLessThan(0.05)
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
        it.heir = { ...it.heir, hero }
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
    expect(isDone(scratched, "shellfish")).toBe(true)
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
    expect(isDone(winWith(["timidTaper"]), "halfAChandelier")).toBe(false)
  })

  it("counts what is taken back from the cousin", () => {
    const run = litRun("cousinsCandle")
    const cousin = addFoe(run, "cousin", 300)
    cousin.purse = 200
    play(run, {}, 2)
    fellFoe(run, cousin)
    expect(isDone(run, "familyMatters")).toBe(true)
  })
})

describe("the follies", () => {
  it("see who stands still for too long, and who hits only air", () => {
    const run = litRun()
    addFoe(run, "candleback", -850).stunSteps = 1e6
    play(run, {}, 50 * STEPS_PER_SECOND)
    expect(isDone(run, "stillLife")).toBe(false)
    play(run, {}, 11 * STEPS_PER_SECOND)
    expect(isDone(run, "stillLife")).toBe(true)
    for (let i = 0; i < 30; i += 1) {
      play(run, { attack: true }, 5)
      play(run, {}, 45)
    }
    expect(isDone(run, "freshAir")).toBe(true)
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

  it("see who lets a clerk trip over his own words", () => {
    const run = newRun()
    const { x, y } = run.hero
    const trip = () => {
      run.events = [{ type: "antic", foe: "stenotaph", what: "own word", x, y }]
      stepDeeds(run)
    }
    trip()
    expect(isDone(run, "yourWords")).toBe(false)
    for (let i = 0; i < 4; i += 1) trip()
    expect(isDone(run, "yourWords")).toBe(true)
  })

  it("see who falls right at the start", () => {
    const run = newRun()
    hurt(run, 1e4)
    expect(isDone(run, "shortReign")).toBe(true)
    expect(isDone(run, "cantTakeIt")).toBe(false)
  })
})

describe("the chronicle", () => {
  it("writes each deed down once, and pays for it once", () => {
    const legacy = createLegacy(1)
    expect(chronicle(legacy, ["crownsOff"])).toEqual(["crownsOff"])
    const { gold } = legacy
    expect(gold).toBeGreaterThan(0)
    expect(chronicle(legacy, ["crownsOff"])).toEqual([])
    expect(legacy.gold).toBe(gold)
  })

  it("sees what takes a whole family", () => {
    const legacy = createLegacy(1)
    const [heir] = drawHeirs(legacy)
    for (let i = 0; i < 10; i += 1) {
      expect(chronicle(legacy)).toEqual([])
      legacy.family.push({ ...heir, gold: 0, rooms: 1, hasWon: false })
    }
    expect(chronicle(legacy)).toEqual(["fullTable"])
  })

  it("names children after deeds, and makes heirs a little better", () => {
    const names = (deeds: DeedName[]) =>
      Array.from({ length: 200 }, (_, random) =>
        drawHeirs({ random }, undefined, deeds).map(({ name }) => name),
      ).flat()
    const isOops = (name: string) => name.startsWith("Oops ")
    expect(names([]).some(isOops)).toBe(false)
    expect(names(["shortReign"]).some(isOops)).toBe(true)
    const [heir] = drawHeirs({ random: 1 })
    const plain = statsOf(heir, {})
    const better = statsOf(heir, {}, null, {}, ["byAThread", "crownsOff"])
    expect(better.health).toBeGreaterThan(plain.health)
    expect({ ...better, health: plain.health }).toEqual(plain)
  })

  it("never makes them so much better that castles get easy", () => {
    for (const hero of Object.keys(heroes) as HeroName[]) {
      const heir = { name: "Wren", hero, quirk: "storyteller" } as const
      const plain = statsOf(heir, {})
      const all = statsOf(heir, {}, null, {}, deedNames)
      for (const stat of ["damage", "speed", "goldShare"] as const) {
        expect(all[stat] / plain[stat]).toBeLessThan(1.35)
      }
      // As much is added for the frail as for the sturdy, as by an upgrade.
      const fed = statsOf(heir, { porridge: 2 })
      expect(all.health).toBeLessThan(fed.health)
    }
  })
})
