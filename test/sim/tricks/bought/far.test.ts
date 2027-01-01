import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { statsOf } from "@/test/sim/grown"
import { carryOver } from "@/src/sim/carry"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { startRun } from "@/src/sim/run"
import type { Levels, UpgradeName } from "@/src/sim/upgrades"
import { IN_TIME } from "@/src/sim/tricks/bought/firmHandshake"
import { sizeOfChick, youngestOf } from "@/src/sim/tricks/bought/youngest"
import { play, playUntil } from "@/test/sim/play"
import { doneBy, foesOf, wearing } from "@/test/sim/tricks/wearing"

/** What the feathers at the ends of the tail do. */

const toughen = (run: Run) => {
  for (const foe of foesOf(run)) foe.health = 10_000
}
const healthOf = (run: Run) => foesOf(run).map(({ health }) => health)

describe("the youngest", () => {
  const FLOOR = "#...@....c.....#"

  it("comes along from the start, and pecks who is near without being asked", () => {
    const run = wearing("youngest", { floor: FLOOR })
    toughen(run)
    const events = playUntil(run, () => healthOf(run)[0] < 10_000)
    // It crouches first, which is seen and heard.
    expect(doneBy(events, "youngest")).toEqual(["crouches", "pecks"])
    const none = wearing("youngest", { level: 0, floor: FLOOR })
    toughen(none)
    play(none, {}, 300)
    expect(healthOf(none)).toEqual([10_000])
  })

  it("grows by those who fall, and pecks harder then", () => {
    const run = wearing("youngest", { floor: FLOOR })
    const peck = () => {
      toughen(run)
      playUntil(run, () => healthOf(run)[0] < 10_000)
      return 10_000 - healthOf(run)[0]
    }
    const small = sizeOfChick(run)
    const weak = peck()
    const events = []
    while (sizeOfChick(run) === small) {
      const { x, y } = run.hero
      const foe = createFoe("candleback", 900, x + 3 * CELL, y)
      foesOf(run).push(foe)
      hurtFoe(run, foe, 10_000, 1)
      events.push(...play(run, {}, 1))
      expect(youngestOf(run).eaten).toBeLessThan(100)
    }
    expect(sizeOfChick(run)).toBeGreaterThan(small)
    expect(peck()).toBeGreaterThan(weak)
  })

  it("is as large in the next part of the castle", () => {
    const run = wearing("youngest", { floor: FLOOR })
    youngestOf(run).eaten = 30
    const next = wearing("youngest", { floor: FLOOR })
    carryOver(run, next)
    expect(sizeOfChick(next)).toBe(sizeOfChick(run))
  })

  it("goes on from room to room beside the hero", () => {
    const run = wearing("youngest")
    play(run, {}, 30)
    run.hero.x += 6 * CELL
    play(run, {}, 90)
    expect(Math.abs(youngestOf(run).x - run.hero.x)).toBeLessThan(3 * CELL)
  })
})

describe("the hen's own wings", () => {
  /** How high it gets with jump held all the time. */
  const highest = (level: number) => {
    const run = wearing("henWings", { level })
    const { y } = run.hero
    let top = y
    play(run, {}, 1)
    for (let i = 0; i < 90; i += 1) {
      play(run, { jump: true }, 1)
      top = Math.min(top, run.hero.y)
    }
    return y - top
  }

  it("lift the hero on where a jump ends, as long as jump is held", () => {
    expect(highest(1)).toBeGreaterThan(highest(0) + CELL)
  })

  it("don't lift whoever drops through a platform back onto it", () => {
    const run = wearing("henWings")
    const room = run.rooms[run.at]
    const column = Math.floor(run.hero.x / CELL)
    const row = Math.floor(run.hero.y / CELL) - 4
    for (const at of [column - 1, column, column + 1])
      room.grid[row][at] = "platform"
    Object.assign(run.hero, { y: row * CELL, isGrounded: true })
    play(run, {}, 1)
    const { y } = run.hero
    play(run, { down: true, jump: true }, 4)
    play(run, { jump: true }, 40)
    expect(run.hero.y).toBeGreaterThan(y + CELL)
  })

  it("get tired, and are fresh again on the ground", () => {
    const run = wearing("henWings")
    play(run, {}, 1)
    const fly = () => doneBy(play(run, { jump: true }, 300), "henWings")
    expect(fly()).toContain("tires")
    expect(run.hero.isGrounded).toBe(true)
    play(run, {}, 10)
    expect(fly()).toContain("opens")
  })

  it("let the hero down through a ledge, and open with the next jump", () => {
    for (const steps of [1, 6, 30]) {
      const run = wearing("henWings", { floor: "#...@..........#" })
      const { hero } = run
      play(run, {}, 1)
      const ground = hero.y
      // A ledge three cells over the ground, all through the room.
      const row = Math.round(ground / CELL) - 3
      const room = run.rooms[run.at]
      room.grid = room.grid.map((cells, i) =>
        i === row
          ? cells.map((cell) => (cell === "empty" ? "platform" : cell))
          : cells,
      )
      hero.y = row * CELL
      play(run, {}, 2)
      expect(hero.isGrounded).toBe(true)
      play(run, { down: true }, 2)
      const events = play(run, { down: true, jump: true }, steps)
      events.push(...play(run, { jump: steps > 1 }, 10))
      expect(doneBy(events, "henWings")).toEqual([])
      expect(hero.y).toBeGreaterThan(row * CELL)
      play(run, {}, 60)
      expect(hero.y).toBeCloseTo(ground)
      expect(doneBy(play(run, { jump: true }, 60), "henWings")).toContain(
        "opens",
      )
    }
  })

  it("leave a short jump as it was", () => {
    const run = wearing("henWings")
    play(run, {}, 1)
    const events = play(run, { jump: true }, 4)
    events.push(...play(run, {}, 80))
    expect(doneBy(events, "henWings")).toEqual([])
  })
})

describe("the long second", () => {
  const LEVELS: Levels = { longSecond: 1, swallowRibbon: 1 }
  const dashing = (levels: Levels) => {
    const run = wearing("longSecond", { floor: "#...@....c.....#" })
    run.levels = levels
    Object.assign(run.stats, statsOf(run.heir, levels))
    play(run, { dash: true }, 2)
    const [foe] = foesOf(run)
    return { run, foe }
  }
  const strikeAt = ({ run, foe }: ReturnType<typeof dashing>) => {
    foe.mood = "strike"
    return hurtHero(run, 5, foe.x, { foe })
  }

  it("slows all enemies once the hero dashes through an attack", () => {
    const shotAfter = (levels: Levels) => {
      const now = dashing(levels)
      strikeAt(now)
      const { run, foe } = now
      foe.mood = "rest"
      const at = { x: 13 * CELL, y: 2 * CELL, vx: -4, vy: 0 }
      launch(run, { look: "blot", size: 20, damage: 1, gravity: 0, ...at })
      play(run, {}, 40)
      return at.x - run.shots[0].x
    }
    expect(shotAfter(LEVELS)).toBeLessThan(shotAfter({ swallowRibbon: 1 }) / 2)
  })

  it("doesn't slow the hero, and is over after a while", () => {
    const now = dashing(LEVELS)
    const usual = now.run.help
    expect(strikeAt(now)).toBe(false)
    now.foe.mood = "rest"
    const events = playUntil(now.run, ({ events: told }) =>
      doneBy(told, "longSecond").includes("ends"),
    )
    expect(doneBy(events, "longSecond")).toEqual(["ends"])
    expect(now.run.help).toEqual(usual)
  })

  it("doesn't slow them for ever if the hero falls in it, and is helped up", () => {
    const now = dashing(LEVELS)
    const { run, foe } = now
    const usual = run.help
    run.heir = { ...run.heir, quirk: "greatAunt" }
    strikeAt(now)
    foe.mood = "rest"
    play(run, {}, 30)
    run.hero.health = 1
    const at = { x: run.hero.x, y: run.hero.y, vx: 0, vy: 0 }
    launch(run, { look: "blot", size: 20, damage: 9, gravity: 0, ...at })
    const events = playUntil(run, ({ events: told }) =>
      doneBy(told, "longSecond").includes("ends"),
    )
    expect(events.map(({ type }) => type)).toContain("helpedUp")
    expect(run.help).toEqual(usual)
  })

  it("isn't had by dashing through who only stands there", () => {
    const { run, foe } = dashing(LEVELS)
    foe.mood = "idle"
    hurtHero(run, 5, foe.x, { foe })
    expect(doneBy(run.events, "longSecond")).toEqual([])
    foe.mood = "strike"
    hurtHero(run, 5, foe.x, { foe })
    expect(doneBy(run.events, "longSecond")).toEqual(["begins"])
  })
})

describe("the long goodbye", () => {
  const FLOOR = "#..@.c....c....#"
  const fellFirst = (level: number, floor = FLOOR) => {
    const run = wearing("longGoodbye", { level, floor })
    const [first, ...others] = foesOf(run)
    for (const foe of others) foe.health = 10_000
    hurtFoe(run, first, 10_000, 1)
    const events = play(run, {}, 80)
    return { events, others }
  }

  it("sends whoever falls on into the others", () => {
    expect(fellFirst(0).others[0].health).toBe(10_000)
    const { others, events } = fellFirst(1)
    expect(others[0].health).toBeLessThan(10_000)
    expect(doneBy(events, "longGoodbye")).toContain("knocks")
  })

  it("goes on with those who fall by that", () => {
    const run = wearing("longGoodbye", { floor: "#..@.c...c...c.#" })
    const [first, second, last] = foesOf(run)
    second.health = 1
    last.health = 10_000
    hurtFoe(run, first, 10_000, 1)
    play(run, {}, 160)
    expect(foesOf(run)).toEqual([last])
    expect(last.health).toBeLessThan(10_000)
  })
})

describe("the firm handshake", () => {
  const FLOOR = "#...@.c........#"
  const meet = (level: number, isLate = false, way = 1) => {
    const run = wearing("firmHandshake", { level, floor: FLOOR })
    toughen(run)
    const [foe] = foesOf(run)
    play(run, { attack: true }, 1)
    playUntil(run, ({ hero }) => hero.moveSteps > (isLate ? IN_TIME : 1))
    foe.mood = "strike"
    const isHurt = hurtHero(run, 5, run.hero.x + way * CELL, { foe })
    return { run, foe, isHurt }
  }

  it("turns a strike back that is met by the beginning of a swing", () => {
    expect(meet(0).isHurt).toBe(true)
    const { run, foe, isHurt } = meet(1)
    expect(isHurt).toBe(false)
    expect(run.hero.health).toBe(run.stats.health)
    expect(foe.dazedSteps).toBeGreaterThan(0)
    expect(doneBy(run.events, "firmHandshake")).toEqual(["shakes"])
  })

  it("is there as well where the swing gets to them first", () => {
    const strike = (mood: "strike" | "rest") => {
      const run = wearing("firmHandshake", { floor: FLOOR })
      toughen(run)
      const [foe] = foesOf(run)
      foe.mood = mood
      const events = play(run, { attack: true }, 1)
      events.push(...playUntil(run, () => foe.health < 10_000))
      return { events, foe, lost: 10_000 - foe.health }
    }
    const met = strike("strike")
    expect(doneBy(met.events, "firmHandshake")).toEqual(["shakes"])
    expect(met.foe.dazedSteps).toBeGreaterThan(0)
    const calm = strike("rest")
    expect(met.lost).toBeGreaterThan(calm.lost)
    expect(doneBy(calm.events, "firmHandshake")).toEqual([])
  })

  it("needs the right moment, and the right side", () => {
    expect(meet(1, true).isHurt).toBe(true)
    expect(meet(1, false, -1).isHurt).toBe(true)
  })

  it("sends back what is thrown", () => {
    const run = wearing("firmHandshake", { floor: FLOOR })
    play(run, { attack: true }, 1)
    const { x, y } = run.hero
    const at = { x: x + 40, y: y - 50, vx: -6, vy: 0 }
    launch(run, { look: "blot", size: 20, damage: 5, gravity: 0, ...at })
    play(run, {}, 3)
    expect(run.hero.health).toBe(run.stats.health)
    expect(run.shots.filter(({ isFriendly }) => !isFriendly)).toEqual([])
  })
})

describe("the packed trunk", () => {
  const setOut = (level: number, seed = 1, more = {}) => {
    const levels = { packedTrunk: level } satisfies Partial<
      Record<UpgradeName, number>
    >
    const heir = {
      name: "Wren",
      hero: "bellguard",
      quirk: "storyteller",
    } as const
    const stats = statsOf(heir, levels)
    return startRun({ random: seed, heir, levels, stats, color: 0, ...more })
  }
  const bundlesOf = ({ finds, at }: Run) =>
    finds.bundles.filter(({ room }) => room === at)

  it("stands by the hero as it sets out, and has a find to choose in it", () => {
    for (let seed = 1; seed < 12; seed += 1) {
      const run = setOut(1, seed)
      const [bundle] = bundlesOf(run)
      expect(Math.abs(bundle.x - run.hero.x)).toBeLessThan(4 * CELL)
      run.hero.x = bundle.x
      play(run, {}, 40)
      play(run, { up: true }, 1)
      expect(run.finds.offer?.cards).toHaveLength(3)
    }
    expect(bundlesOf(setOut(0))).toEqual([])
  })

  it("lets one take two of them in the end", () => {
    const run = setOut(2)
    expect(bundlesOf(run)[0].picks).toBe(2)
  })

  it("isn't there again in the next part", () => {
    const first = setOut(1)
    const next = setOut(1, 1, { part: 1, from: 0, before: first })
    expect(bundlesOf(next)).toEqual([])
  })
})
