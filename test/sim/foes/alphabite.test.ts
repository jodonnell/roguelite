import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { foes } from "@/src/sim/foes"
import { letterOf, LETTERS } from "@/src/sim/foes/alphabite"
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
const swarmOf = (run: Run) => run.rooms[run.at].foes

describe("the alphabite", () => {
  it("is the smallest of its part by far", () => {
    for (const kind of ["rubric", "slipsmith", "omnibus"] as const)
      expect(foes[kind].width).toBeGreaterThan(2 * foes.alphabite.width)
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

  it("is another letter than the one next to it", () => {
    const letters = swarmOf(runIn(ROOM)).map(letterOf)
    expect(new Set(letters).size).toBe(LETTERS.length)
  })
})
