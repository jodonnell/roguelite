import { describe, expect, it } from "vitest"
import { axisOf, SEATS, turnpole } from "@/src/sim/furniture/turnpole"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "../play"

const ROOM = `
########################
#......................#
#......................#
#......................#
#......................#
#......................#
#......................#
#......................#
#......................#
#......................#
#.@.........1..........#
########################
`
const loft = () => runIn(ROOM, { furniture: { 1: "turnpole" } })
const poleOf = (run: Run) => run.rooms[run.at].pieces[0]
const seatsOf = (run: Run) => turnpole.ledges?.(poleOf(run), run) ?? []

/** Has the hero hit the pole from where it stands, and waits until that is over. */
const turn = (run: Run) => {
  playUntil(run, () => poleOf(run).state !== "", { attack: true }, 60)
  playUntil(run, () => poleOf(run).state === "")
}
const standAtPole = (run: Run) => {
  Object.assign(run.hero, { x: axisOf(poleOf(run)) - 80, facing: 1 })
}

describe("the pole with seats in the dovecote", () => {
  it("has seats on both of its sides", () => {
    const run = loft()
    const x = axisOf(poleOf(run))
    const sides = seatsOf(run).map(({ left }) => left > x)
    expect(new Set(sides).size).toBe(2)
    expect(sides).toHaveLength(SEATS.length)
  })

  it("brings each seat to the other side when it is hit", () => {
    const run = loft()
    const x = axisOf(poleOf(run))
    const before = seatsOf(run).map(({ left }) => left > x)
    standAtPole(run)
    turn(run)
    const now = seatsOf(run).map(({ left }) => left > x)
    expect(now).toEqual(before.map((isRight) => !isRight))
    turn(run)
    expect(seatsOf(run).map(({ left }) => left > x)).toEqual(before)
  })

  it("takes along whoever sits on it", () => {
    const run = loft()
    const x = axisOf(poleOf(run))
    const [seat] = seatsOf(run)
    // At the inner end of it, from where every weapon reaches the pole.
    const middle = seat.left > x ? seat.left : seat.right
    Object.assign(run.hero, {
      x: middle,
      y: seat.y,
      facing: middle > x ? -1 : 1,
    })
    play(run, {}, 3)
    expect(run.hero.y).toBe(seat.y)
    turn(run)
    expect(run.hero.y).toBe(seat.y)
    expect(run.hero.x > x).toBe(middle < x)
  })

  it("isn't hit again before it has come round", () => {
    const run = loft()
    standAtPole(run)
    playUntil(run, () => poleOf(run).state !== "", { attack: true }, 60)
    const { steps } = poleOf(run)
    play(run, {}, 4)
    play(run, { attack: true }, 24)
    expect(poleOf(run).steps).toBeGreaterThan(steps + 20)
  })
})
