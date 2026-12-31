import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { play, playUntil } from "../play"
import { ledgeOf, pieceOf, roomWith, setOn } from "./roomWith"

const HEIGHT = 30
const FLOOR = HEIGHT - 2
const shaft = () => roomWith("bookLift", { 1: "@", [FLOOR]: "1111" }, HEIGHT)

describe("a book lift", () => {
  it("waits at the foot of its shaft, level with the floor", () => {
    const run = shaft()
    run.hero.x += 6 * CELL
    const { y } = ledgeOf(run)
    play(run, {}, 100)
    expect(ledgeOf(run).y).toBe(y)
    expect(y).toBe((FLOOR + 1) * CELL)
  })

  it("lets those pass who only walk over it", () => {
    const run = shaft()
    const { left, right, y } = ledgeOf(run)
    Object.assign(run.hero, { x: left - CELL, y, wasX: left - CELL, wasY: y })
    playUntil(run, ({ hero }) => hero.x > right + CELL, { right: true })
    expect(ledgeOf(run).y).toBe(y)
  })

  it("takes whoever stands on it up, and stops there", () => {
    const run = shaft()
    const { y } = ledgeOf(run)
    setOn(run)
    playUntil(run, () => pieceOf(run).state === "up")
    const top = ledgeOf(run).y
    expect(top).toBeLessThan(y - 10 * CELL)
    expect(run.hero.y).toBeCloseTo(top, 3)
    play(run, {}, 200)
    expect(ledgeOf(run).y).toBe(top)
  })

  it("leaves behind who meets a wall with the head", () => {
    const run = shaft()
    setOn(run)
    const { grid } = run.rooms[run.at]
    const { right, y } = ledgeOf(run)
    const column = right / CELL - 1
    const roof = y / CELL - 5
    // Only the edge of the lift is under it, so that goes on up.
    for (let row = roof; row > roof - 4; row -= 1) grid[row][column] = "solid"
    run.hero.x = right - CELL - run.hero.width / 2 + 4
    playUntil(run, () => ledgeOf(run).y < run.hero.y - CELL)
    expect(run.hero.y - run.hero.height).toBeGreaterThanOrEqual(
      (roof + 1) * CELL,
    )
  })

  it("comes down again once nobody is on it", () => {
    const run = shaft()
    const { y } = ledgeOf(run)
    setOn(run)
    playUntil(run, () => pieceOf(run).state === "up")
    run.hero.x += 6 * CELL
    playUntil(run, () => pieceOf(run).state === "")
    expect(ledgeOf(run).y).toBe(y)
  })

  it("goes on up when one hops on it", () => {
    const run = shaft()
    setOn(run)
    play(run, {}, 60)
    const before = ledgeOf(run).y
    play(run, { jump: true }, 1)
    playUntil(run, ({ hero }) => hero.isGrounded)
    play(run, {}, 30)
    expect(ledgeOf(run).y).toBeLessThan(before)
  })
})
