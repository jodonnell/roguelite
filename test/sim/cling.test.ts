import { describe, expect, it } from "vitest"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "./play"

const SHAFT = `
########
#......#
#......#
#......#
#......#
#......#
#......#
#......#
#......#
#......#
#......#
#@.....#
########
`

const inShaft = (clings = true) => runIn(SHAFT, { stats: { clings } })
const isClinging = ({ hero }: Run) => hero.cling !== 0
const isLanded = ({ hero }: Run) => hero.isGrounded

/** Jumps up beside the wall on the left, and falls down along it. */
const jumpUp = (run: Run) => {
  play(run, { left: true, jump: true }, 14)
  playUntil(run, ({ hero }) => hero.vy > 0, { left: true })
}

describe("a hero that clings to walls", () => {
  it("slides down slowly while it holds on to one", () => {
    const stepsDown = (clings: boolean) => {
      const run = inShaft(clings)
      jumpUp(run)
      const from = run.step
      playUntil(run, isLanded, { left: true })
      return run.step - from
    }
    expect(stepsDown(true)).toBeGreaterThan(stepsDown(false) * 2)
  })

  it("lets go when it no longer holds on, and on the ground", () => {
    const run = inShaft()
    jumpUp(run)
    playUntil(run, isClinging, { left: true })
    play(run, {}, 1)
    expect(isClinging(run)).toBe(false)
    playUntil(run, isLanded, { left: true })
    expect(isClinging(run)).toBe(false)
  })

  it("looks away from the wall, and so does its blow", () => {
    const run = inShaft()
    jumpUp(run)
    playUntil(run, isClinging, { left: true })
    play(run, { left: true, attack: true }, 1)
    expect(run.hero.facing).toBe(1)
  })

  it("hops off, away from it, and higher than it was", () => {
    const run = inShaft()
    jumpUp(run)
    playUntil(run, isClinging, { left: true })
    const { x, y } = run.hero
    play(run, { left: true, jump: true }, 6)
    expect(run.hero.x).toBeGreaterThan(x)
    expect(run.hero.y).toBeLessThan(y)
  })

  it("gets to the top of a shaft by hopping", () => {
    const run = inShaft()
    jumpUp(run)
    const top = run.hero.height * 1.5 + 60
    let way: "left" | "right" = "left"
    playUntil(
      run,
      ({ hero }) => {
        if (isClinging(run)) way = hero.cling < 0 ? "right" : "left"
        play(run, { [way]: true }, 1)
        play(run, { [way]: true, jump: true }, 14)
        return hero.y < top
      },
      {},
      60,
    )
  })

  it("is only for those that can", () => {
    const run = inShaft(false)
    jumpUp(run)
    play(run, { left: true }, 10)
    expect(isClinging(run)).toBe(false)
  })
})
