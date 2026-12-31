import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { PLUNGE_SPEED } from "@/src/sim/hero"
import { play, playUntil } from "../play"
import { ledgeOf, pieceOf, roomWith, setOn, strikeAt } from "./roomWith"

const HEIGHT = 24
const bottle = (rows = {}) => roomWith("cork", { 20: "1", ...rows }, HEIGHT)
const plungeOn = (run: ReturnType<typeof bottle>) => {
  const { left, right, y } = ledgeOf(run)
  const { hero } = run
  Object.assign(hero, { x: (left + right) / 2, y: y - 1, isGrounded: false })
  Object.assign(hero, { move: "plunge", moveSteps: 99, vy: PLUNGE_SPEED })
  play(run, {}, 1)
}
/** How far up the hero gets from here on. */
const highest = (run: ReturnType<typeof bottle>, steps = 90) => {
  let top = run.hero.y
  for (let i = 0; i < steps; i += 1) {
    play(run, {}, 1)
    top = Math.min(top, run.hero.y)
  }
  return pieceOf(run).homeY - top
}

describe("the cork in the ink", () => {
  it("holds a hero, and only gives a little", () => {
    const run = bottle()
    setOn(run)
    play(run, {}, 60)
    expect(run.hero.isGrounded).toBe(true)
    expect(run.hero.y).toBeCloseTo(ledgeOf(run).y)
    expect(Math.abs(run.hero.y - pieceOf(run).homeY)).toBeLessThan(CELL / 2)
  })

  it("shoots a hero that plunges on it far up, and floats again", () => {
    const run = bottle()
    plungeOn(run)
    expect(highest(run)).toBeGreaterThan(11 * CELL)
    play(run, {}, 200)
    expect(pieceOf(run).state).toBe("")
    const off = Math.abs(ledgeOf(run).y - pieceOf(run).homeY)
    expect(off).toBeLessThan(CELL / 2)
  })

  it("does so for one that bounced off it as well", () => {
    const run = bottle()
    setOn(run)
    run.hero.move = "plunge"
    strikeAt(run)
    Object.assign(run.hero, { move: "free", vy: -10, isGrounded: false })
    expect(highest(run)).toBeGreaterThan(11 * CELL)
  })

  it("leaves alone who isn't over it when it comes up", () => {
    const run = bottle()
    plungeOn(run)
    Object.assign(run.hero, { x: 3 * CELL, y: (HEIGHT - 1) * CELL, vy: 0 })
    expect(highest(run)).toBeLessThan(2 * CELL)
  })

  it("only bobs when it is struck from the side", () => {
    const run = bottle()
    setOn(run)
    strikeAt(run)
    expect(highest(run)).toBeLessThan(CELL)
  })

  it("knocks what stands over it into the air", () => {
    const run = bottle({ 17: "b" })
    const [foe] = run.rooms[run.at].foes
    const { x, homeY } = pieceOf(run)
    const { health } = foe
    plungeOn(run)
    playUntil(run, () => {
      Object.assign(foe, { x, y: homeY - 20 })
      return pieceOf(run).state === ""
    })
    expect(foe.health).toBeLessThan(health)
  })
})
