import { describe, expect, it } from "vitest"
import { CELL, isStoneAt } from "@/src/sim/grid"
import { play, playUntil } from "@/test/sim/play"
import { cast, deedsOf, foeOf, holding, lostBy, thingsOf } from "./cast"

/** A steep slope, with a foe on the level ground over it. */
const HILL = `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..................c...........#
#.............../###############
#............../################
#.........@.../#################
################################
`

describe("on a slope", () => {
  it("a cabbage is planted a step ahead, up as well as down", () => {
    for (const way of ["left", "right"] as const) {
      const run = holding("springCabbage", HILL)
      const { hero } = run
      playUntil(run, () => hero.x > 15.5 * CELL, { right: true })
      play(run, { [way]: true }, 1)
      const { x } = hero
      cast(run)
      playUntil(run, () => thingsOf(run, "grown").length > 0)
      const [cabbage] = thingsOf(run, "grown")
      expect((cabbage.x - x) * hero.facing).toBeGreaterThan(hero.width / 2)
      expect(cabbage.tilt).toBe(1)
    }
  })

  it("a bathtub comes down where the hero is, and slides up to the foe", () => {
    const run = holding("somebodysBathtub", HILL)
    playUntil(run, ({ hero }) => hero.x > 14.5 * CELL, { right: true })
    cast(run)
    const [{ way }] = thingsOf(run, "falling")
    playUntil(run, () => thingsOf(run, "standing").length > 0)
    const [tub] = thingsOf(run, "standing")
    expect(tub.x).toBeGreaterThan(run.hero.x)
    // Its shadow has told where it lands.
    expect(tub.y).toBeCloseTo(way)
    playUntil(run, ({ freeze }) => freeze === 0)
    const before = lostBy(run)
    foeOf(run).x = 24 * CELL
    run.hero.x = tub.x - CELL
    play(run, { attack: true }, 1)
    playUntil(run, () => lostBy(run) > before)
    expect(tub.count).toBe(0)
  })

  it("a frame breaks where it gets into the ground", () => {
    const run = holding("stillLife", HILL)
    playUntil(run, ({ hero }) => hero.x > 13 * CELL, { right: true })
    const { grid } = run.rooms[run.at]
    const events = cast(run)
    events.push(
      ...play(run, {}, 40, () => {
        for (const { x, y, height } of thingsOf(run, "frame")) {
          expect(isStoneAt(grid, x, y - height / 2)).toBe(false)
        }
        return false
      }),
    )
    expect(deedsOf(events)).toContain("ended")
  })
})
