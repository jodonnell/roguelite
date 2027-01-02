import { describe, expect, it } from "vitest"
import { foes } from "@/src/sim/foes"
import { foresee } from "@/src/sim/foresee"
import { CELL, cellAt } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { RUBBED_STEPS } from "@/src/sim/rubbed"
import type { Run } from "@/src/sim/state"
import { WINDUP_STEPS } from "@/src/sim/foes/rubric"
import { boxOf } from "@/src/sim/body"
import { boxesOf, createFoe, harmsOf } from "@/src/sim/stepFoes"
import { play, playUntil, runIn } from "../play"

const ROOM = `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#........@.......e.............#
#......-------------...........#
#..............................#
#..............................#
#..............................#
################################
`
const ROW = 7
const LEDGE = { from: 7, to: 20 }
const FLOOR = 11 * CELL
const rubricOf = (run: Run) =>
  run.rooms[run.at].foes.find(({ kind }) => kind === "rubric")!
/** How many cells of the ledge are there. */
const leftOf = (run: Run, row = ROW) => {
  let count = 0
  for (let column = LEDGE.from; column < LEDGE.to; column += 1) {
    if (cellAt(run.rooms[run.at].grid, column, row) === "platform") count += 1
  }
  return count
}
const WHOLE = LEDGE.to - LEDGE.from
/** Nothing touches the hero, whatever comes. */
const quietly = (picture = ROOM) => {
  const run = runIn(picture)
  run.hero.safeSteps = 100_000
  return run
}
const isAghast = (run: Run) => rubricOf(run).attack === "aghast"
const isFlat = (run: Run) => rubricOf(run).attack === "flat"

describe("the rubric", () => {
  it("rubs out the ledge that it goes along, and the hero falls", () => {
    const run = quietly()
    playUntil(run, () => rubricOf(run).mood === "windup")
    expect(leftOf(run)).toBe(WHOLE)
    playUntil(run, () => leftOf(run) < WHOLE / 2)
    playUntil(run, () => run.hero.y === FLOOR, {}, 90)
  })

  it("rubs out nothing while one only looks where it will go", () => {
    const run = quietly()
    playUntil(run, () => rubricOf(run).mood === "windup")
    play(run, {}, 30)
    expect(foresee(run, rubricOf(run))).not.toEqual([])
    expect(leftOf(run)).toBe(WHOLE)
  })

  it("hurts who stands in its way, and nobody who jumps over it", () => {
    const run = runIn(ROOM)
    const { health } = run.hero
    playUntil(run, () => run.hero.health < health)
    expect(rubricOf(run).mood).toBe("strike")
  })

  it("lies so flat as it rubs that a jump from where one stands goes over it", () => {
    const leads = Array.from({ length: 20 }, (_, lead) => {
      const run = runIn(ROOM.replaceAll("-", "#"))
      const { health } = run.hero
      playUntil(run, () => rubricOf(run).mood === "strike")
      play(run, {}, lead)
      play(run, { jump: true }, 60)
      return run.hero.health === health
    })
    expect(leads.filter(Boolean).length).toBeGreaterThan(8)
  })

  it("can be hit on its back while that is up, and harms nobody with it", () => {
    const run = quietly()
    const rubric = rubricOf(run)
    playUntil(run, () => rubric.mood === "strike")
    Object.assign(rubric, { mood: "windup", moodSteps: WINDUP_STEPS - 1 })
    const { top } = boxOf(rubric)
    expect(Math.min(...boxesOf(rubric).map((box) => box.top))).toBeLessThan(top)
    expect(harmsOf(rubric)).toHaveLength(1)
  })

  it("is left with nothing under it, falls, and lies there", () => {
    const run = quietly()
    playUntil(run, () => isAghast(run))
    const rubric = rubricOf(run)
    const { y } = rubric
    play(run, {}, 10)
    expect(rubric.y).toBe(y)
    playUntil(run, () => isFlat(run), {}, 120)
    expect(rubric.y).toBe(FLOOR)
    const { health } = rubric
    hurtFoe(run, rubric, 2, 1)
    expect(health - rubric.health).toBeGreaterThan(2)
  })

  it("rubs nothing out of stone", () => {
    const run = quietly(ROOM.replace("-------------", "#############"))
    playUntil(run, () => rubricOf(run).mood === "strike")
    playUntil(run, () => rubricOf(run).mood === "rest")
    expect(isAghast(run)).toBe(false)
    expect(cellAt(run.rooms[run.at].grid, 12, ROW)).toBe("solid")
  })

  it("lets all of it be written again after a while", () => {
    const run = quietly()
    playUntil(run, () => isFlat(run))
    rubricOf(run).heldSteps = 10_000
    play(run, {}, RUBBED_STEPS)
    expect(leftOf(run)).toBe(WHOLE)
  })

  it("takes its gaps along when it falls", () => {
    const run = quietly()
    playUntil(run, () => isFlat(run))
    run.rooms[run.at].foes = []
    playUntil(run, () => leftOf(run) === WHOLE, {}, 60)
  })

  it("comes up to a hero on another ledge", () => {
    const run = quietly(
      ROOM.replace("e", ".").replace(
        "#..............................#\n####",
        "#...............e..............#\n####",
      ),
    )
    expect(rubricOf(run).y).toBe(FLOOR)
    playUntil(run, () => rubricOf(run).y === ROW * CELL)
    playUntil(run, () => leftOf(run) < WHOLE)
  })

  it("drops its friends as well, and they see stars", () => {
    const run = quietly()
    const friend = createFoe("candleback", 9, 13 * CELL, ROW * CELL)
    run.rooms[run.at].foes.push(friend)
    playUntil(run, () => friend.dazedSteps > 0)
    playUntil(run, () => friend.y > ROW * CELL, {}, 30)
    expect(friend.health).toBe(foes.candleback.health)
  })

  it("leaves what a door has under it, and what a jar stands on", () => {
    const run = quietly(ROOM.replace("e....", "e.o.."))
    playUntil(run, () => isAghast(run))
    expect(cellAt(run.rooms[run.at].grid, 19, ROW)).toBe("platform")
  })
})
