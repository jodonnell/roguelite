import { describe, expect, it } from "vitest"
import { boxOf, overlaps } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { WINDUP } from "@/src/sim/foes/overdue"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { boxesOf, sendHome } from "@/src/sim/stepFoes"
import { play, playUntil, runIn } from "../play"

const ghostOf = (run: Run) => run.rooms[run.at].foes[0]
const mood = (run: Run) => ghostOf(run).mood
const hasTaken = (run: Run) => ghostOf(run).purse > 0

const ROOM = `
##############################
#............................#
#............................#
#............................#
#............................#
#............................#
#..........@........v........#
##############################
`
const richRun = () => {
  const run = runIn(ROOM)
  run.gold = 100
  return run
}

describe("the overdue", () => {
  it("winds up, sweeps through the hero, and takes a part of its gold", () => {
    const run = richRun()
    playUntil(run, () => mood(run) === "windup")
    expect(run.gold).toBe(100)
    const events = playUntil(run, hasTaken)
    expect(events.map(({ type }) => type)).toContain("fine")
    expect(run.gold).toBeLessThan(100)
    expect(run.gold).toBeGreaterThan(0)
    expect(run.gold + ghostOf(run).purse).toBe(100)
  })

  it.each([2.5, 3.5, 4.5])(
    "sweeps on under a hero that jumps as it is %d cells away",
    (away) => {
      const run = richRun()
      playUntil(run, () => mood(run) === "strike")
      const isNear = ({ hero }: Run) =>
        Math.abs(ghostOf(run).x - hero.x) < ghostOf(run).width / 2 + away * CELL
      playUntil(run, isNear)
      playUntil(run, () => mood(run) === "rest", { jump: true })
      expect(run.gold).toBe(100)
    },
  )

  it("goes where it has pointed, also if the hero is behind it by then", () => {
    const run = richRun()
    playUntil(run, () => mood(run) === "windup")
    play(run, {}, WINDUP.points)
    const ghost = ghostOf(run)
    const { facing } = ghost
    run.hero.x = ghost.x - facing * 4 * CELL
    playUntil(run, () => mood(run) === "rest")
    expect(ghost.facing).toBe(facing)
    expect(run.gold).toBe(100)
  })

  it("can be hit at its train, as that is rolled up over it", () => {
    const run = richRun()
    playUntil(run, () => mood(run) === "windup")
    const topOf = () => Math.min(...boxesOf(ghostOf(run)).map(({ top }) => top))
    const before = topOf()
    play(run, {}, WINDUP.points)
    expect(topOf()).toBeLessThan(before - ghostOf(run).height / 2)
  })

  it("makes off with the gold, and does nothing more", () => {
    const run = richRun()
    playUntil(run, hasTaken)
    const { gold } = run
    const taken = ghostOf(run).purse
    let far = 0
    for (let i = 0; i < 900; i += 1) {
      play(run, {}, 1)
      expect(mood(run)).toBe("idle")
      far = Math.max(far, Math.abs(ghostOf(run).x - run.hero.x))
    }
    expect(far).toBeGreaterThan(8 * CELL)
    expect(run.gold).toBe(gold)
    expect(ghostOf(run).purse).toBe(taken)
  })

  it("is out of breath before long, and hangs where one can hit it", () => {
    const run = richRun()
    playUntil(run, hasTaken)
    const isWithinReach = () => {
      const ghost = ghostOf(run)
      const beside = boxOf({ ...ghost, x: run.hero.x })
      return Math.abs(ghost.vx) < 1 && overlaps(beside, boxOf(run.hero))
    }
    let steps = 0
    for (let i = 0; i < 10 * STEPS_PER_SECOND; i += 1) {
      play(run, {}, 1)
      if (isWithinReach()) steps += 1
    }
    expect(steps).toBeGreaterThan(STEPS_PER_SECOND)
  })

  it("does nothing to a hero that runs into it as it flees", () => {
    const run = richRun()
    playUntil(run, hasTaken)
    const { gold } = run
    play(run, {}, 20)
    const { x, y } = ghostOf(run)
    Object.assign(run.hero, { x, y, safeSteps: 0 })
    const { health } = run.hero
    play(run, {}, 2)
    expect(run.hero.health).toBe(health)
    expect(run.gold).toBe(gold)
  })

  it("gives all of it back when it falls", () => {
    const run = richRun()
    playUntil(run, hasTaken)
    hurtFoe(run, ghostOf(run), ghostOf(run).health, 1)
    const { loot } = run.rooms[run.at]
    const spilled = loot.reduce((sum, { value }) => sum + value, 0)
    expect(run.gold + spilled).toBeGreaterThan(100)
  })

  it("still has it when the hero leaves the room and comes back", () => {
    const run = richRun()
    playUntil(run, hasTaken)
    const { purse } = ghostOf(run)
    expect(sendHome(run.rooms[run.at].foes)[0].purse).toBe(purse)
  })

  it("finds nothing on a hero without gold", () => {
    const run = runIn(ROOM)
    playUntil(run, ({ hero, stats }) => hero.health < stats.health)
    expect(hasTaken(run)).toBe(false)
    expect(run.gold).toBe(0)
  })

  it("leaves the gold to the heirs of a hero that its touch fells", () => {
    const run = richRun()
    run.hero.health = 1
    playUntil(run, ({ ending }) => ending === "fallen")
    play(run, {}, 5)
    expect(run.gold).toBe(100)
    expect(hasTaken(run)).toBe(false)
  })

  it("leaves the gold alone when a moth takes the hit", () => {
    const run = richRun()
    run.hero.moths = 1
    playUntil(run, ({ hero }) => hero.moths === 0)
    expect(run.gold).toBe(100)
  })
})
