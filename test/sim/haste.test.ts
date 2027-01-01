import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { HASTE_FROM, hasteOf } from "@/src/sim/haste"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { statsOf } from "@/src/sim/heirs"
import { GALLOP_PACE, RUN_UP_STEPS } from "@/src/sim/heroes/knacks/warhorse"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { releaseHunter } from "@/src/sim/hunter/stepHunter"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { luckWith, luckyOf } from "./lucky/chases"
import { placeLucky } from "@/src/sim/lucky/stepLucky"
import { runIn } from "./play"

const wide = (floor: string) =>
  [
    "#".repeat(64),
    ...Array.from({ length: 15 }, () => `#${".".repeat(62)}#`),
    `#..@${".".repeat(59)}#`,
    floor,
  ].join("\n")
const LONG = wide("#".repeat(64))
/** The floor ends after so many cells, and there are spikes in the hole. */
const ENDS = 24

const inRoom = (hero: HeroName = "bellguard", picture = LONG): Run => {
  const heir = { name: "Wren", hero, quirk: "storyteller" } as const
  const run = runIn(picture, { heir, stats: statsOf(heir, {}) })
  run.rooms[run.at].color = 1
  return run
}
const fight = (run: Run) => {
  const room = run.rooms[run.at]
  room.foes.push(createFoe("candleback", 900, 60 * CELL, run.hero.y))
  return run
}
const play = (run: Run, steps: number, held: Partial<Input> = {}) => {
  for (let i = 0; i < steps; i += 1) stepRun(run, { ...NO_INPUT, ...held })
}
/** How far it gets in the next step. */
const pace = (run: Run, held: Partial<Input> = { right: true }) => {
  const { x } = run.hero
  play(run, 1, held)
  return Math.abs(run.hero.x - x)
}
const SOON = 40

describe("a room that is won", () => {
  it.each(Object.keys(heroes) as HeroName[])(
    "has the %s run clearly faster",
    (name) => {
      const [won, fought] = [inRoom(name), fight(inRoom(name))]
      play(won, SOON, { right: true })
      play(fought, SOON, { right: true })
      expect(pace(won)).toBeGreaterThan(1.2 * pace(fought))
    },
  )

  it("takes a moment to do so, and none to stop it", () => {
    const run = inRoom()
    play(run, HASTE_FROM, { right: true })
    const first = pace(run)
    expect(first).toBeCloseTo(run.stats.speed)
    play(run, 5, { right: true })
    expect(pace(run)).toBeGreaterThan(first)
    play(run, SOON, { right: true })
    expect(pace(run, {})).toBeLessThan(run.stats.speed)
  })

  it("keeps a gallop faster than any run", () => {
    const run = inRoom("warhorse")
    play(run, RUN_UP_STEPS + 5, { right: true })
    const { knack, x } = run.hero
    expect(knack?.of === "warhorse" && knack.phase).toBe("gallop")
    expect(x).toBeLessThan(40 * CELL)
    const walk = statsOf(run.heir, {}).speed
    expect(pace(run)).toBeGreaterThan(walk * GALLOP_PACE)
    // But it isn't hurled along.
    expect(pace(run)).toBeLessThan(walk * GALLOP_PACE * 1.3)
  })

  it("changes nothing about a dash out of a run", () => {
    const paths = [inRoom(), fight(inRoom())].map((run) => {
      play(run, SOON, { right: true })
      const { x, y } = run.hero
      return Array.from({ length: 8 }, () => {
        play(run, 1, { right: true, dash: true })
        return [run.hero.x - x, run.hero.y - y].map(Math.round)
      })
    })
    expect(paths[0]).toEqual(paths[1])
  })
})

/** A jump out of a run: how far and how high it gets, and how long it takes. */
const jumpOf = (run: Run, held: Partial<Input> = { right: true }) => {
  play(run, SOON, held)
  const { x, y } = run.hero
  let [steps, top] = [0, y]
  do {
    play(run, 1, { ...held, jump: true })
    top = Math.min(top, run.hero.y)
    steps += 1
  } while (!run.hero.isGrounded && steps < 300)
  return { far: Math.abs(run.hero.x - x), high: y - top, steps }
}

describe("a jump in a room that is won", () => {
  it.each(Object.keys(heroes) as HeroName[])(
    "has the same arc for the %s, only sooner",
    (name) => {
      for (const held of [{ right: true }, {}]) {
        const won = jumpOf(inRoom(name), held)
        const fought = jumpOf(fight(inRoom(name)), held)
        expect(won.steps).toBeLessThan(0.9 * fought.steps)
        expect(Math.abs(won.high - fought.high)).toBeLessThan(CELL / 10)
        // It comes down in the middle of a step, so it is that near.
        expect(Math.abs(won.far - fought.far)).toBeLessThan(CELL / 2)
      }
    },
  )

  it("is left alone by what blows the hero up", () => {
    const heights = [inRoom(), fight(inRoom())].map((run) => {
      play(run, 1, { jump: true })
      return Array.from({ length: 30 }, () => {
        run.hero.vy = Math.max(-6, run.hero.vy - 1.5)
        play(run, 1, { jump: true })
        return Math.round(run.hero.y)
      })
    })
    expect(heights[0]).toEqual(heights[1])
  })
})

describe("steps that it can jump", () => {
  /** A floor that is so many cells higher up to its end, and then goes on. */
  const stepped = (high: number, isDown = true) => {
    const rows = LONG.split("\n").map((row) => [...row])
    for (let up = 0; up < high; up += 1) {
      for (let column = 1; column < 63; column += 1) {
        if (column < ENDS === isDown) rows[16 - up][column] = "#"
      }
    }
    rows[16][3] = isDown ? "#" : "."
    rows[16 - (isDown ? high : 0)][3] = "@"
    return inRoom("bellguard", rows.map((row) => row.join("")).join("\n"))
  }
  /** How fast it is just before the step. */
  const paceAtStep = (run: Run) => {
    while (run.hero.x < (ENDS - 1.5) * CELL) play(run, 1, { right: true })
    return pace(run)
  }

  it.each([1, 2, 3])("don't slow it on its way %i cells down", (high) => {
    const run = stepped(high)
    expect(paceAtStep(run)).toBeGreaterThan(1.2 * run.stats.speed)
  })

  it.each([1, 2, 3])("nor %i cells up", (high) => {
    const run = stepped(high, false)
    expect(paceAtStep(run)).toBeGreaterThan(1.2 * run.stats.speed)
  })

  it("but a drop does that it couldn't jump back up", () => {
    const run = stepped(5)
    expect(paceAtStep(run)).toBeLessThanOrEqual(run.stats.speed)
  })
})

describe("nobody is hasty", () => {
  const isHasty = (run: Run) => {
    play(run, SOON, { right: true })
    return run.hero.haste > 0
  }

  it("before the color is back", () => {
    const run = inRoom()
    run.rooms[run.at].color = 0.5
    run.rooms[run.at].lostFoes = 1
    expect(isHasty(run)).toBe(false)
  })

  it("in a fight, whatever it does on the ground and in the air", () => {
    const run = fight(inRoom())
    for (let i = 0; i < 300; i += 1) {
      const isBack = i % 150 > 75
      play(run, 1, { right: !isBack, left: isBack, jump: i % 50 > 20 })
      expect(hasteOf(run.hero)).toBe(1)
    }
  })

  it("any more in the air, once something is there to fight", () => {
    const run = inRoom()
    play(run, SOON, { right: true })
    play(run, 5, { right: true, jump: true })
    expect(hasteOf(run.hero)).toBeGreaterThan(1)
    fight(run)
    play(run, 1, { right: true, jump: true })
    expect(hasteOf(run.hero)).toBe(1)
  })

  it("while the hunter is there, and stops at once as it comes", () => {
    const run = inRoom()
    expect(isHasty(run)).toBe(true)
    releaseHunter(run)
    if (!run.hunter) throw new Error("There is no hunter")
    run.hunter.room = run.at
    run.hunter.mood = "hunts"
    play(run, 1, { right: true })
    expect(run.hero.haste).toBe(0)
  })

  it("while it hunts the lucky one, and both are as fast as ever", () => {
    const run = inRoom()
    expect(isHasty(run)).toBe(true)
    placeLucky(run, luckWith("biter"))
    Object.assign(luckyOf(run), { room: run.at, mood: "flees" })
    play(run, 1, { right: true })
    expect(run.hero.haste).toBe(0)
  })

  it("while a trap is at work", () => {
    const run = inRoom()
    const plan = { kind: "yawn", column: 50, row: 14, columns: 3, rows: 3 }
    const trapped = runIn(LONG, { traps: [plan as never] })
    trapped.rooms[trapped.at].color = 1
    expect(isHasty(trapped)).toBe(false)
    expect(isHasty(run)).toBe(true)
  })

  it.each([
    ["a ledge", "."],
    ["spikes", "^"],
  ])("near %s", (_, mark) => {
    const floor = "#".repeat(ENDS) + mark.repeat(64 - ENDS)
    const run = inRoom("bellguard", wide(floor))
    play(run, 5, { right: true })
    while (run.hero.x < (ENDS - 1) * CELL) {
      const { x } = run.hero
      play(run, 1, { right: true })
      // All the way from here on it is as fast as it ever was.
      if (x < (ENDS - 2.5) * CELL) continue
      expect(run.hero.x - x).toBeLessThanOrEqual(run.stats.speed)
    }
  })
})
