import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import type { TrapPlan } from "@/src/sim/traps/trap"
import { play, playUntil } from "../play"
import { FLOOR, hallWith, isHurt, putHero, trapIn, until } from "./stage"
import { PLANS } from "./plans"

const PLAN = PLANS.blot
const LEFT = PLAN.column * CELL
const RIGHT = (PLAN.column + PLAN.columns) * CELL

/** How far the ink has come, as a place in the room. */
const edgeOf = (run: Run) => {
  const { way, at, box } = trapIn(run)
  return way > 0 ? box.left + at : box.right - at
}
const gapOf = (run: Run) => trapIn(run).way * (run.hero.x - edgeOf(run))

/** The ink is out, and comes after a hero that is so many cells into its page. */
const chased = (cells = 9, plan: TrapPlan = PLAN) => {
  const { run } = hallWith(plan)
  putHero(run, LEFT + cells * CELL)
  until(run, "strike")
  return run
}

describe("the blot", () => {
  it("stays in its pot while one is still in the margin", () => {
    const { run } = hallWith(PLAN)
    putHero(run, LEFT - 0.6 * CELL)
    play(run, {}, 300)
    expect(trapIn(run).mood).toBe("idle")
  })

  it.each([
    { from: "left", x: LEFT + 3 * CELL, way: 1 },
    { from: "right", x: RIGHT - 3 * CELL, way: -1 },
  ])("comes from behind who came in from the $from", ({ x, way }) => {
    const { run } = hallWith(PLAN)
    putHero(run, x)
    until(run, "windup")
    expect(trapIn(run).way).toBe(way)
    expect(gapOf(run)).toBeGreaterThan(0)
  })

  it("comes nearer to who dawdles, and never outruns who runs", () => {
    const slow = chased()
    const before = gapOf(slow)
    play(slow, {}, 40)
    expect(gapOf(slow)).toBeLessThan(before)
    const quick = chased()
    playUntil(quick, ({ hero }) => hero.x > RIGHT, { right: true })
    expect(isHurt(quick)).toBe(false)
  })

  it("is quicker the farther one is ahead, so that it is never forgotten", () => {
    const stepOf = (cells: number) => {
      const run = chased()
      putHero(run, LEFT + cells * CELL)
      const { at } = trapIn(run)
      play(run, {}, 1)
      return trapIn(run).at - at
    }
    expect(stepOf(18)).toBeGreaterThan(stepOf(5))
  })

  it("hurts whom it catches, throws them on, and draws back for a moment", () => {
    const run = chased(5)
    playUntil(run, isHurt)
    const { x } = run.hero
    playUntil(run, () => run.freeze === 0)
    play(run, {}, 30)
    expect(run.hero.x).toBeGreaterThan(x)
    expect(gapOf(run)).toBeGreaterThan(4 * CELL)
  })

  it("spits out who falls into what is spilled below", () => {
    const run = chased(9, { ...PLAN, far: [0, FLOOR - 1] })
    playUntil(run, isHurt)
    playUntil(run, () => run.freeze === 0)
    let highest = run.hero.y
    for (let i = 0; i < 40; i += 1) {
      play(run, {}, 1)
      highest = Math.min(highest, run.hero.y)
    }
    expect(highest).toBeLessThan((FLOOR - 3) * CELL)
  })

  it("never costs the last of one's health", () => {
    const run = chased(5)
    run.hero.health = 2
    play(run, {}, 900)
    expect(isHurt(run)).toBe(true)
    expect(run.hero.health).toBeGreaterThan(0)
    expect(run.ending).toBeNull()
  })

  it("dries up for good behind who has outrun it, and pays", () => {
    const run = chased()
    const events = playUntil(run, () => trapIn(run).isSpent, {
      right: true,
    })
    expect(run.hero.x).toBeGreaterThan(RIGHT)
    expect(events.some((e) => e.type === "trap" && e.act === "solved")).toBe(
      true,
    )
    expect(run.rooms[run.at].loot.length).toBeGreaterThan(0)
    until(run, "idle")
    putHero(run, (LEFT + RIGHT) / 2)
    play(run, {}, 300)
    expect(trapIn(run).mood).toBe("idle")
  })

  it("isn't outrun by who waits in the margin that it came from", () => {
    const { run } = hallWith(PLAN)
    putHero(run, LEFT + 3 * CELL)
    until(run, "windup")
    putHero(run, LEFT - 0.6 * CELL)
    until(run, "rest")
    expect(trapIn(run).isSpent).toBe(false)
    expect(isHurt(run)).toBe(false)
  })

  it("blots out a chest that it gets to", () => {
    const run = chased()
    const x = LEFT + 2 * CELL
    const { props } = run.rooms[run.at]
    props.push({ kind: "chest", id: 7, x, y: FLOOR * CELL, hits: 3 })
    const events = playUntil(run, () => edgeOf(run) > x + CELL)
    expect(run.rooms[run.at].props).toEqual([])
    expect(events.some((e) => e.type === "trap" && e.act === "lost")).toBe(true)
  })

  it("lights the room only once it is outrun", () => {
    const run = chased()
    const room = run.rooms[run.at]
    expect(room.color).toBeLessThan(1)
    playUntil(run, () => trapIn(run).isSpent, { right: true })
    expect(room.color).toBe(1)
  })
})
