import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { HASTE_FROM } from "@/src/sim/haste"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { statsOf } from "@/src/sim/ringers"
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
  const ringer = { name: "Wren", hero, quirk: "storyteller" } as const
  const run = runIn(picture, { ringer, stats: statsOf(ringer, {}) })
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
    const walk = statsOf(run.ringer, {}).speed
    expect(pace(run)).toBeGreaterThan(walk * GALLOP_PACE)
    // But it isn't hurled along.
    expect(pace(run)).toBeLessThan(walk * GALLOP_PACE * 1.3)
  })

  it.each(["jump", "dash"] as const)(
    "changes nothing about a %s out of a run",
    (key) => {
      const paths = [inRoom(), fight(inRoom())].map((run) => {
        play(run, SOON, { right: true })
        const { x, y } = run.hero
        return Array.from({ length: key === "jump" ? 30 : 8 }, () => {
          play(run, 1, { right: true, [key]: true })
          return [run.hero.x - x, run.hero.y - y].map(Math.round)
        })
      })
      expect(paths[0]).toEqual(paths[1])
    },
  )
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
