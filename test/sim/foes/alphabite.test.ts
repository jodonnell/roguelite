import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { foes } from "@/src/sim/foes"
import { letterOf, LETTERS, WINDUP } from "@/src/sim/foes/alphabite"
import { boxesOf, harmsOf } from "@/src/sim/stepFoes"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "../play"

const ROOM = `
####################
#..................#
#..................#
#..................#
#..................#
#..@........PPP....#
####################
`
const windsUpFor = (steps: number, { mood, moodSteps }: Foe) =>
  mood === "windup" && moodSteps === steps
const swarmOf = (run: Run) => run.rooms[run.at].foes

describe("the alphabite", () => {
  it("is the smallest of its part", () => {
    for (const kind of ["rubric", "slipsmith", "omnibus"] as const)
      expect(foes[kind].width).toBeGreaterThan(foes.alphabite.width)
  })

  it("comes running with its friends, and jumps at the hero", () => {
    const run = runIn(ROOM)
    playUntil(run, () =>
      swarmOf(run).every(({ x }) => x - run.hero.x < 4 * CELL),
    )
    playUntil(run, ({ hero, stats }) => hero.health < stats.health)
  })

  it("goes down with one blow", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 10_000
    const letter = swarmOf(run)[0]
    run.rooms[run.at].foes = [letter]
    letter.x = run.hero.x + CELL
    play(run, { attack: true }, 20)
    expect(letter.health).toBeLessThanOrEqual(0)
  })

  it("rings just as long before each of its leaps, also if it has to wait", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 10_000
    const rang = new Map<number, number>()
    const warned: number[] = []
    play(run, {}, 900, () => {
      for (const foe of swarmOf(run)) {
        if (windsUpFor(WINDUP.rings, foe)) rang.set(foe.id, run.step)
        const at = rang.get(foe.id)
        if (foe.mood !== "strike" || at === undefined) continue
        warned.push(run.step - at)
        rang.delete(foe.id)
      }
      return false
    })
    expect(warned.length).toBeGreaterThan(3)
    expect(new Set(warned).size).toBe(1)
  })

  it("leaps to where the hero was as it rang", () => {
    const run = runIn(ROOM)
    const [letter] = swarmOf(run)
    swarmOf(run).length = 1
    playUntil(run, () => windsUpFor(WINDUP.rings, letter))
    const way = Math.sign(run.hero.x - letter.x)
    run.hero.x = letter.x - way * 2 * CELL
    playUntil(run, () => letter.mood === "strike" && letter.vx !== 0)
    expect(Math.sign(letter.vx)).toBe(way)
  })

  it("has its friends lean back with it, and duck as it rings", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 10_000
    const [first, ...others] = swarmOf(run)
    for (const other of others) other.moodSteps = -1000
    for (const does of ["leans", "ducks"])
      playUntil(
        run,
        () =>
          first.mood === "windup" &&
          others.every(({ attack, vx }) => attack === does && vx === 0),
      )
    playUntil(run, () => first.mood === "rest")
    expect(others.every(({ attack }) => attack === "")).toBe(true)
  })

  it("stands beside its friends, as letters do in a word", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 10_000
    const letters = swarmOf(run)
    play(run, {}, 600, () => {
      const waiting = letters
        .filter(({ mood, vx }) => mood === "idle" && vx === 0)
        .map(({ x }) => x)
        .toSorted((a, b) => a - b)
      for (const [i, x] of waiting.slice(1).entries())
        expect(x - waiting[i]).toBeGreaterThan(foes.alphabite.width * 0.8)
      return letters.some(({ mood }) => mood === "strike")
    })
  })

  it("can be hit in its open mouth, which harms nobody yet", () => {
    const run = runIn(ROOM)
    const [letter] = swarmOf(run)
    playUntil(run, () => windsUpFor(WINDUP.holds, letter))
    expect(boxesOf(letter).length).toBeGreaterThan(1)
    expect(harmsOf(letter)).toHaveLength(1)
  })

  it("is another letter than the one next to it", () => {
    const letters = swarmOf(runIn(ROOM)).map(letterOf)
    expect(new Set(letters).size).toBe(LETTERS.length)
  })
})
