import { describe, expect, it } from "vitest"
import { landingOf } from "@/src/draw/danger/warnings"
import { CELL } from "@/src/sim/grid"
import { play, playUntil, runIn } from "../../sim/play"

const ROOM = `
######################################
#....................................#
#....................................#
#....................................#
#....................................#
#....................................#
#....................................#
#.........s.......@..................#
######################################
`
/** What hurts unseen is known for at least so long. */
const FAIR = 30

describe("the ring where something thrown comes down", () => {
  it("is there long before a blot hits whoever runs from it", () => {
    const run = runIn(ROOM)
    const pot = run.rooms[run.at].foes[0]
    pot.wary = "run"
    playUntil(run, ({ shots }) => shots.length > 0)
    const [blot] = run.shots
    const { grid } = run.rooms[run.at]
    const end = landingOf(blot, grid)
    expect(end?.steps).toBeGreaterThanOrEqual(FAIR)
    let steps = 0
    const { health } = run.hero
    while (run.shots.includes(blot) && run.hero.health === health) {
      play(run, { right: true }, 1)
      steps += 1
    }
    expect(steps).toBeGreaterThanOrEqual(FAIR)
  })

  it("is where it does come down", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 10_000
    playUntil(run, ({ shots }) => shots.length > 0)
    const [blot] = run.shots
    const end = landingOf(blot, run.rooms[run.at].grid)
    playUntil(run, ({ shots }) => !shots.includes(blot))
    expect(Math.abs(blot.x - (end?.x ?? 0))).toBeLessThan(CELL / 2)
  })
})
