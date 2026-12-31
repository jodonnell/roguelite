import { describe, expect, it } from "vitest"
import { play, playUntil, runIn } from "../play"

const roost = () =>
  runIn(
    `
####################
#..................#
#..................#
#..................#
#..................#
#@.............1...#
####################
`,
    { furniture: { 1: "letterGoose" } },
  )

describe("a goose folded from a letter", () => {
  it("roosts until somebody comes near, then flies up and out", () => {
    const run = roost()
    const [goose] = run.rooms[run.at].pieces
    play(run, {}, 60)
    expect(goose.state).toBe("")
    playUntil(run, () => goose.state === "flies", { right: true })
    const { y } = goose
    play(run, {}, 30)
    expect(goose.y).toBeLessThan(y)
    playUntil(run, () => goose.state === "gone")
  })

  it("drops what it was sent with, once", () => {
    const run = roost()
    const { loot, pieces } = run.rooms[run.at]
    playUntil(run, () => pieces[0].state === "flies", { right: true })
    expect(loot.length).toBeGreaterThan(0)
    const count = loot.length
    play(run, {}, 10)
    expect(loot.length).toBeLessThanOrEqual(count)
  })
})
