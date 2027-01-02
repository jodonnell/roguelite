import { describe, expect, it } from "vitest"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { meet } from "./arena"

const pipsIn = ({ shots }: Run) => shots.filter(({ look }) => look === "pip")

const TALL = [
  "#".repeat(32),
  ...Array<string>(15).fill(`#${".".repeat(30)}#`),
  `#${".".repeat(14)}@${".".repeat(15)}#`,
  "#".repeat(32),
].join("\n")

const met = (aside = 4) => {
  const all = meet("dandelord", { aside, above: 3 })
  all.hero.safeSteps = 1e6
  return all
}

/** The pips of its next row, and where each of them came down. */
const sow = (run: Run, foe: Foe) => {
  const at = new Map<object, number>()
  playUntil(run, () => foe.mood === "strike", {}, 400)
  playUntil(run, () => {
    for (const pip of pipsIn(run)) at.set(pip, pip.x)
    return foe.mood !== "strike" && pipsIn(run).length === 0
  })
  return [...at.values()].sort((a, b) => a - b)
}

describe("The Earl of Weeds", () => {
  it("keeps out of reach of whoever stands on the floor", () => {
    const { run, hero, foe } = met(5)
    play(run, {}, 200)
    expect(hero.y - foe.y).toBeGreaterThan(3 * CELL)
  })

  it("isn't chased out of sight by whoever jumps", () => {
    const { run, hero, foe } = meet("dandelord", { above: 3, picture: TALL })
    hero.safeSteps = 1e6
    playUntil(run, () => foe.mood === "windup", {}, 400)
    const was = foe.y
    const aloft = hero.y - 3 * CELL
    for (let i = 0; i < 200; i += 1) {
      Object.assign(hero, { y: aloft, vy: 0 })
      play(run, {}, 1)
    }
    expect(was - foe.y).toBeLessThan(CELL)
  })

  it("sows wider each time, with gaps in it to stand in", () => {
    const { run, hero, foe } = met()
    const rows = [sow(run, foe), sow(run, foe)]
    expect(rows[1].length).toBeGreaterThan(rows[0].length)
    for (const row of rows)
      for (const [i, x] of row.slice(1).entries())
        expect(x - row[i]).toBeGreaterThan(hero.width * 1.5)
  })

  it("leaves nothing on the floor", () => {
    const { run, foe } = met()
    sow(run, foe)
    expect(run.shots).toEqual([])
  })

  it("has no hair left after three rows, and comes down", () => {
    const { run, hero, foe } = met()
    for (let i = 0; i < 3; i += 1) {
      expect(foe.dazedSteps).toBe(0)
      playUntil(run, () => foe.mood === "strike", {}, 400)
      playUntil(run, () => foe.mood !== "strike")
    }
    playUntil(run, () => foe.dazedSteps > 0, {}, 200)
    expect(foe.y).toBe(hero.y)
    // And then it grows again.
    playUntil(run, () => hero.y - foe.y > 3 * CELL, {}, 500)
  })
})
