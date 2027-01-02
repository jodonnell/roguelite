import { describe, expect, it } from "vitest"
import { craftIn } from "@/src/sim/craft"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "@/test/sim/play"
import { apart, EMPTY, HALL, lostBy, wield } from "./wield"

const pinOf = (run: Run) => craftIn(run.hero, "rollingPin").pin
/** Holds a blow back for so long, and lets go. */
const roll = (run: Run, holds: number) => {
  play(run, { attack: true }, holds)
  return play(run, {}, 8)
}

describe("the runaway rolling pin", () => {
  it("rolls off once a blow was held back, and not at a tap", () => {
    const tapped = wield("rollingPin", EMPTY)
    roll(tapped, 1)
    expect(pinOf(tapped)).toBeNull()
    const held = wield("rollingPin", EMPTY)
    roll(held, 90)
    const pin = pinOf(held)
    const from = pin?.x ?? 0
    play(held, {}, 10)
    expect(pinOf(held)?.x).toBeGreaterThan(from + 2 * CELL)
  })

  it("rolls over somebody who is far away, and on", () => {
    const run = wield("rollingPin", HALL)
    const foe = apart(run, 7 * CELL)
    roll(run, 90)
    playUntil(run, () => lostBy(run) > 0)
    expect(foe.vx).toBeGreaterThan(0)
    expect(pinOf(run)).not.toBeNull()
  })

  it("is larger the longer it was held, and goes farther", () => {
    const farWith = (holds: number) => {
      const run = wield("rollingPin", EMPTY)
      roll(run, holds)
      const { height = 0 } = pinOf(run) ?? {}
      let far = 0
      playUntil(run, () => {
        far = Math.max(far, pinOf(run)?.x ?? 0)
        return pinOf(run) === null
      })
      return { height, far }
    }
    const [half, full] = [farWith(20), farWith(90)]
    expect(half.height).toBeGreaterThan(0)
    expect(full.height).toBeGreaterThan(half.height)
    expect(full.far).toBeGreaterThan(half.far)
  })

  it("is tossed up first by a blow upwards, and rolls on from where it falls", () => {
    for (const holds of [20, 90]) {
      const run = wield("rollingPin", HALL)
      const foe = apart(run, CELL / 2)
      foe.y = run.hero.y - 4 * CELL
      foe.wasY = foe.y
      foe.stunSteps = 1000
      play(run, { up: true, attack: true }, holds)
      playUntil(run, () => pinOf(run) !== null, { up: true }, 30)
      const ground = run.hero.y
      let highest = ground
      playUntil(run, () => {
        highest = Math.min(highest, pinOf(run)?.y ?? ground)
        return highest < ground && pinOf(run)?.y === ground
      })
      expect(ground - highest).toBeGreaterThan(3 * CELL)
      const from = pinOf(run)?.x ?? 0
      expect(Math.abs(from - run.hero.x)).toBeLessThan(3 * CELL)
      playUntil(run, () => (pinOf(run)?.x ?? 0) > from + 2 * CELL, {}, 60)
    }
  })

  it("breaks at a wall", () => {
    const run = wield("rollingPin", EMPTY)
    run.hero.x = 26 * CELL
    const events = [...roll(run, 90), ...play(run, {}, 30)]
    const what = events.map((event) => event.type === "craft" && event.what)
    expect(what).toContain("breaks")
    expect(pinOf(run)).toBeNull()
  })
})
