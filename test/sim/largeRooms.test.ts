import { describe, expect, it } from "vitest"
import type { FoeName } from "@/src/sim/foes"
import { CELL, SCREEN_COLUMNS, SCREEN_ROWS } from "@/src/sim/grid"
import type { Siege } from "@/src/sim/siege"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { mayBegin } from "@/src/sim/turns"
import { play, playUntil, runIn } from "./play"

/** A hall that is three screens long, with the hero near its left end. */
const LONG = 3 * SCREEN_COLUMNS
const wall = "#".repeat(LONG)
const air = `#${".".repeat(LONG - 2)}#`
const HALL = [
  wall,
  ...Array<string>(SCREEN_ROWS - 3).fill(air),
  `#${".".repeat(12)}@${".".repeat(LONG - 15)}#`,
  wall,
].join("\n")

type Placed = readonly [kind: FoeName, aside: number, above: number]
const inHall = (...placed: Placed[]) => {
  const run = runIn(HALL)
  const { hero } = run
  hero.safeSteps = 1e6
  const { foes } = run.rooms[run.at]
  for (const [kind, aside, above] of placed) {
    const [x, y] = [hero.x + aside * CELL, hero.y - above * CELL]
    const foe = createFoe(kind, foes.length + 1, x, y)
    foe.moodSteps = 25
    foe.isGrounded = above === 0
    foe.facing = aside > 0 ? -1 : 1
    foes.push(foe)
  }
  return { run, hero, foes }
}

describe("in a room that is larger than the screen", () => {
  it("only foes that are seen take turns with one another", () => {
    const { run, foes } = inHall(
      ["puddlewick", 5, 0],
      ["puddlewick", 60, 0],
      ["puddlewick", 65, 0],
    )
    const [near, ...far] = foes
    for (const foe of far) {
      foe.mood = "windup"
      foe.waited = 500
    }
    expect(mayBegin(near, run)).toBe(true)
  })

  it("two don't begin anything together that nobody sees", () => {
    const { run, foes } = inHall(["biter", 13.5, 4], ["sloshpot", 10.8, 0])
    const [book] = foes
    let isBound = false
    playUntil(
      run,
      () => {
        book.x = Math.max(book.x, run.hero.x + 13.5 * CELL)
        isBound ||= foes.some(({ bond }) => bond)
        return run.step > 300
      },
      {},
      400,
    )
    expect(isBound).toBe(false)
  })

  it("a book sheds its sparks over a hero far from the left wall", () => {
    const { run, hero, foes } = inHall()
    hero.x += 1.5 * SCREEN_COLUMNS * CELL
    for (const [kind, aside, above] of [
      ["biter", 6, 5],
      ["candleback", 7, 0],
    ] as const) {
      const [x, y] = [hero.x + aside * CELL, hero.y - above * CELL]
      foes.push(createFoe(kind, foes.length + 1, x, y))
      Object.assign(foes.at(-1)!, { moodSteps: 25, isGrounded: above === 0 })
    }
    const near = () =>
      run.shots.some(
        ({ look, x }) => look === "ember" && Math.abs(x - hero.x) < 2 * CELL,
      )
    playUntil(run, near)
    expect(near()).toBe(true)
  })

  it("waves arrive where the hero sees them", () => {
    for (let at = 0; at < 5; at += 1) {
      const { run, hero } = inHall(["puddlewick", 5, 0])
      hero.x += at * 0.5 * SCREEN_COLUMNS * CELL
      const room = run.rooms[run.at]
      room.siege = shutWith(run, ["puddlewick", "candleback", "biter"])
      room.foes = []
      playUntil(run, () => room.foes.length > 0)
      for (const { x, y } of room.foes) {
        expect(Math.abs(x - hero.x)).toBeLessThan((SCREEN_COLUMNS / 2) * CELL)
        expect(Math.abs(y - hero.y)).toBeLessThan((SCREEN_ROWS / 2) * CELL)
        expect(Math.abs(x - hero.x)).toBeGreaterThan(3 * CELL)
      }
      play(run, {}, 1)
    }
  })
})

/** Two screens high, with a floor far below the hero and one next to it. */
const TOWER = [
  "#".repeat(32),
  ...Array<string>(16).fill(`#${".".repeat(30)}#`),
  `#...${"-".repeat(24)}...#`,
  `#${".".repeat(30)}#`,
  `#${".".repeat(30)}#`,
  `#${".".repeat(26)}---.#`,
  `#${".".repeat(30)}#`,
  `#${".".repeat(26)}---.#`,
  `#${".".repeat(30)}#`,
  `#...@.....c${".".repeat(20)}#`,
  "#".repeat(32),
  ...Array<string>(10).fill("#".repeat(32)),
].join("\n")

describe("in a room that is higher than the screen", () => {
  it("no wave arrives below the edge of the picture", () => {
    for (let seed = 1; seed < 9; seed += 1) {
      const run = runIn(TOWER, { seed })
      const { hero } = run
      const room = run.rooms[run.at]
      room.siege = shutWith(run, ["puddlewick", "candleback", "puddlewick"])
      room.foes = []
      Object.assign(hero, { x: 8 * CELL, y: 17 * CELL, safeSteps: 1e6 })
      playUntil(run, () => room.foes.length > 0)
      for (const { y } of room.foes)
        expect(y - hero.y).toBeLessThan((SCREEN_ROWS / 3) * CELL)
    }
  })
})

const shutWith = (run: Run, wave: FoeName[]): Siege => ({
  state: "shut",
  gates: [],
  doors: [],
  count: 2,
  waves: [wave],
  hasLord: false,
  homes: run.rooms[run.at].foes.map((foe) => ({ ...foe })),
  coming: [],
  steps: 0,
  bars: [],
})
