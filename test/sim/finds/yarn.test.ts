import { describe, expect, it } from "vitest"
import type { FindName } from "@/src/sim/finds"
import { giveFind } from "@/src/sim/finds/bag"
import { dealCards } from "@/src/sim/finds/offers"
import { CELL } from "@/src/sim/grid"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { MOST_BALLS, sew, type Yarn } from "@/src/sim/heroes/knacks/yarn/yarn"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "../play"
import { foesOf } from "../look"
import { standIn } from "@/test/sim/standIn"

/*
 * The finds that only the grandmother is offered. Each of them makes something else
 * of her thread.
 */

const OWN = ["cheeseWire", "knightsThimble", "catsHelp"] as const
const HEALTH = 1000

const start = (floor: string, ...finds: FindName[]): Run => {
  const wall = "#".repeat(floor.length)
  const air = `#${".".repeat(floor.length - 2)}#`
  const picture = [wall, ...Array<string>(6).fill(air), floor, wall].join("\n")
  const run = runIn(picture, {
    heir: { name: "Wren", hero: "grandmother", quirk: "storyteller" },
    stats: heroes.grandmother.stats,
  })
  run.hero.safeSteps = 10_000
  for (const find of finds) giveFind(run, find)
  for (const foe of foesOf(run)) {
    Object.assign(standIn(foe), {
      mood: "rest",
      moodSteps: -10_000,
      health: HEALTH,
    })
  }
  return run
}
const yarnOf = (run: Run) => run.hero.knack as Yarn
const lostOf = (run: Run) => foesOf(run).map(({ health }) => HEALTH - health)

const sewOn = (run: Run, ...which: number[]) => {
  for (const i of which) {
    const { x, y, height, id } = foesOf(run)[i]
    sew(run, yarnOf(run), { x, y: y - height / 2 }, id)
  }
}
const isCalm = (run: Run) => {
  const { needle, pull } = yarnOf(run)
  return !needle && !pull && run.freeze === 0
}
const useYarn = (run: Run) => {
  play(run, { spell: true }, 1)
  playUntil(run, isCalm)
}
const lunge = (run: Run) => {
  play(run, { attack: true }, 1)
  playUntil(run, ({ hero, freeze }) => hero.move === "free" && freeze === 0)
}

describe("what only the grandmother finds", () => {
  const offeredTo = (hero: HeroName) => {
    const run = start("#..@.............#")
    run.heir = { ...run.heir, hero }
    const seen = new Set<FindName>()
    for (let i = 0; i < 150; i += 1) {
      for (const name of dealCards(run)) seen.add(name)
    }
    return OWN.filter((name) => seen.has(name))
  }

  it("is offered to her, and to nobody else", () => {
    expect(offeredTo("grandmother")).toEqual(OWN)
    expect(offeredTo("miller")).toEqual([])
  })
})

describe("a length of cheese wire", () => {
  it("cuts whoever stands in her thread, again and again", () => {
    const run = start("#..@....c....c...#", "cheeseWire")
    sewOn(run, 1)
    play(run, {}, 10)
    const [first, end] = lostOf(run)
    expect(first).toBeGreaterThan(0)
    expect(end).toBe(0)
    play(run, {}, 60)
    expect(lostOf(run)[0]).toBeGreaterThan(first)
  })

  it("cuts between two that are sewn, too", () => {
    const run = start("#..@.c...c...c...#", "cheeseWire")
    sewOn(run, 0, 2)
    play(run, {}, 10)
    expect(lostOf(run)[1]).toBeGreaterThan(0)
  })

  it("goes through everybody with her needle, and into the wall", () => {
    const run = start("#.....@..c...c...#", "cheeseWire")
    useYarn(run)
    expect(yarnOf(run).knots.map(({ foe }) => foe)).toEqual([null])
    const pricked = lostOf(run)
    expect(Math.min(...pricked)).toBeGreaterThan(0)
    play(run, {}, 40)
    lostOf(run).forEach((lost, i) => expect(lost).toBeGreaterThan(pricked[i]))
  })

  it("is sewn to the last of them if no wall is near", () => {
    const floor = `#..@...c...c${".".repeat(24)}#`
    const run = start(floor, "cheeseWire")
    useYarn(run)
    expect(yarnOf(run).knots.map(({ foe }) => foe)).toEqual([foesOf(run)[1].id])
    expect(yarnOf(run).balls).toBe(MOST_BALLS - 1)
  })

  it("leaves those alone whom it doesn't touch", () => {
    const run = start("#..@....c....c...#", "cheeseWire")
    sewOn(run, 0)
    play(run, {}, 60)
    expect(lostOf(run)).toEqual([0, 0])
  })

  it("is only a thread without the find", () => {
    const run = start("#..@....c....c...#")
    sewOn(run, 1)
    play(run, {}, 60)
    expect(lostOf(run)).toEqual([0, 0])
  })
})

describe("the thimble of a knight", () => {
  it("has her fly through all that is on her thread, and out behind it", () => {
    const run = start("#..@....c....c......#", "knightsThimble")
    sewOn(run, 0, 1)
    const [near, far] = foesOf(run)
    const { x } = far
    useYarn(run)
    expect(run.hero.x).toBeGreaterThan(x)
    expect(Math.min(...lostOf(run))).toBeGreaterThan(0)
    expect(near.stunSteps).toBeGreaterThan(0)
    expect(near.x).toBeLessThan(x - 2 * CELL)
  })

  it("brings all her yarn home", () => {
    const run = start("#..@....c....c......#", "knightsThimble")
    sewOn(run, 0, 1)
    useYarn(run)
    expect(yarnOf(run)).toMatchObject({ balls: MOST_BALLS, knots: [] })
    expect(yarnOf(run).loose).toEqual([])
  })

  it("has her begin with the one that is nearer", () => {
    const run = start("#..@....c....c......#", "knightsThimble")
    sewOn(run, 1, 0)
    play(run, { spell: true }, 1)
    playUntil(run, () => Math.max(...lostOf(run)) > 0)
    expect(lostOf(run)[0]).toBeGreaterThan(0)
  })

  it("lets go when she jumps", () => {
    const run = start("#..@..........c.....#", "knightsThimble")
    sewOn(run, 0)
    play(run, { spell: true }, 1)
    playUntil(run, ({ hero }) => hero.move === "knack")
    play(run, {}, 4)
    play(run, { jump: true }, 2)
    expect(run.hero.move).toBe("free")
    expect(yarnOf(run)).toMatchObject({ balls: MOST_BALLS, pull: null })
  })

  it("comes to an end before a wall", () => {
    const run = start("#.........@.....c#", "knightsThimble")
    sewOn(run, 0)
    useYarn(run)
    expect(run.hero.move).toBe("free")
    expect(lostOf(run)[0]).toBeGreaterThan(0)
  })
})

describe("the cat's idea of help", () => {
  const ballsIn = (run: Run) =>
    run.finds.things.filter(({ find }) => find === "catsHelp")

  /** One that was fetched, and another behind it. */
  const fetched = (floor = "#..@.....c...c....#") => {
    const run = start(floor, "catsHelp")
    sewOn(run, 0)
    useYarn(run)
    return run
  }

  it("rolls whoever is tugged up into a ball", () => {
    const run = fetched()
    expect(ballsIn(run).map(({ foe }) => foe)).toEqual([foesOf(run)[0].id])
    expect(lostOf(run)[1]).toBe(0)
  })

  it("has a lunge send the ball into the next, however far away", () => {
    const run = fetched()
    lunge(run)
    playUntil(run, () => lostOf(run)[1] > 0)
    expect(lostOf(run)[1]).toBeGreaterThan(0)
  })

  it("rolls both up that were flung at each other", () => {
    const run = start("#..@.....c...c....#", "catsHelp")
    sewOn(run, 0, 1)
    useYarn(run)
    expect(ballsIn(run)).toHaveLength(2)
  })

  it("lets a ball burst at a wall, and hurt who is in it", () => {
    const run = start("#.........@...c..#", "catsHelp")
    sewOn(run, 0)
    useYarn(run)
    play(run, { attack: true }, 1)
    playUntil(run, () => ballsIn(run)[0].since !== null)
    const [lost] = lostOf(run)
    playUntil(run, () => ballsIn(run).length === 0)
    expect(lostOf(run)[0]).toBeGreaterThan(lost)
  })

  it("comes undone by itself after a while", () => {
    const run = fetched()
    const [foe] = foesOf(run)
    playUntil(run, () => ballsIn(run).length === 0)
    playUntil(run, () => foe.stunSteps === 0)
    expect(lostOf(run)[1]).toBe(0)
  })

  it("winds up all that she flies through with the thimble, and off they go", () => {
    const run = start("#..@....c.....c....#", "catsHelp", "knightsThimble")
    sewOn(run, 0)
    play(run, { spell: true }, 1)
    playUntil(run, () => lostOf(run)[1] > 0)
    expect(lostOf(run)[1]).toBeGreaterThan(0)
  })
})
