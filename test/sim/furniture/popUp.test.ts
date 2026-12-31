import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { NOWHERE } from "@/src/sim/furniture/piece"
import { FOLD_STEPS } from "@/src/sim/furniture/popUp"
import { play } from "../play"
import { ledgeOf, pieceOf, roomWith, setOn, strikeAt } from "./roomWith"

const book = (rows = {}) => roomWith("popUp", { 16: "1", ...rows }, 18)
/** The first ledge of the wood, and the first of the castle. */
const WOOD = 0
const CASTLE = 5

describe("the book that pops up", () => {
  it("has a wood stand in it at first, and no castle", () => {
    const run = book()
    expect(ledgeOf(run, WOOD).y).toBeLessThan(pieceOf(run).y)
    expect(ledgeOf(run, CASTLE)).toEqual(NOWHERE)
  })

  it("folds the one away and has the other stand up when a tab is struck", () => {
    const run = book()
    strikeAt(run)
    play(run, {}, FOLD_STEPS * 2 + 2)
    expect(ledgeOf(run, WOOD)).toEqual(NOWHERE)
    expect(ledgeOf(run, CASTLE).y).toBeLessThan(pieceOf(run).y)
    strikeAt(run)
    play(run, {}, FOLD_STEPS * 2 + 2)
    expect(ledgeOf(run, CASTLE)).toEqual(NOWHERE)
    expect(ledgeOf(run, WOOD).y).toBeLessThan(pieceOf(run).y)
  })

  it("takes whoever stands on the page up with the castle", () => {
    const run = book()
    strikeAt(run)
    play(run, {}, FOLD_STEPS * 2 + 2)
    const { left, right, y } = ledgeOf(run, CASTLE)
    strikeAt(run)
    play(run, {}, FOLD_STEPS * 2 + 2)
    // It is where the castle comes up, and on the floor.
    Object.assign(run.hero, {
      x: (left + right) / 2,
      y: pieceOf(run).y,
      vy: 0,
      isGrounded: true,
    })
    strikeAt(run)
    play(run, {}, FOLD_STEPS * 2 + 5)
    expect(run.hero.y).toBeCloseTo(y)
  })

  it("sets a hero down on the page as a tree folds under it", () => {
    const run = book()
    setOn(run, WOOD)
    strikeAt(run)
    play(run, {}, FOLD_STEPS * 2 + 2)
    expect(run.hero.y).toBeGreaterThanOrEqual(pieceOf(run).y - 1)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("isn't struck again while it turns", () => {
    const run = book()
    strikeAt(run)
    play(run, {}, 5)
    const { state } = pieceOf(run)
    strikeAt(run)
    expect(pieceOf(run).state).toBe(state)
  })

  it("throws a foe up that stands where a scene comes up, and not others", () => {
    const run = book({ 15: "c............................c" })
    const [near, far] = run.rooms[run.at].foes
    strikeAt(run)
    play(run, {}, FOLD_STEPS * 2 + 2)
    const { left, right } = ledgeOf(run, CASTLE)
    strikeAt(run)
    play(run, {}, FOLD_STEPS * 2 + 2)
    const { x, y } = pieceOf(run)
    // Foes a screen away would rest.
    Object.assign(run.hero, { x: x - 8 * CELL, y, safeSteps: Infinity })
    Object.assign(near, { x: (left + right) / 2, y, stunSteps: 0 })
    // In the fold, nothing comes up.
    Object.assign(far, { x, y, stunSteps: 0 })
    strikeAt(run)
    let nearest = y
    let farthest = y
    for (let i = 0; i < FOLD_STEPS * 2; i += 1) {
      play(run, {}, 1)
      nearest = Math.min(nearest, near.y)
      farthest = Math.min(farthest, far.y)
    }
    expect(nearest).toBeLessThan(y - 60)
    expect(farthest).toBeGreaterThan(y - 5)
  })
})
