import { describe, expect, it } from "vitest"
import type { FindName } from "@/src/sim/finds"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { fieldWith, lossOf, putFoe } from "./field"

/*
 * Finds that go along with the hero, or have to do with its dashes.
 */

const isReady = ({ freeze, hero }: Run) => freeze === 0 && hero.move === "free"
describe("a comet on a leash", () => {
  it("goes round the hero and hurts whom it meets, again and again", () => {
    const run = fieldWith(["cometOnALeash"])
    const foe = putFoe(run, 130)
    const far = putFoe(run, 500)
    playUntil(run, () => lossOf(foe) > 0)
    const once = lossOf(foe)
    playUntil(run, () => lossOf(foe) > once)
    expect(lossOf(far)).toBe(0)
    expect(run.finds.things).toHaveLength(1)
  })

  it("runs far ahead with a dash, through all, and comes back", () => {
    const run = fieldWith(["cometOnALeash"])
    const foes = [450, 620].map((away) => putFoe(run, away))
    play(run, {}, 40)
    play(run, { right: true, dash: true }, 1)
    playUntil(run, () => foes.every((foe) => lossOf(foe) > 0), {}, 60)
    for (const foe of foes) foe.x = 60
    play(run, {}, 120)
    const [comet] = run.finds.things
    expect(Math.abs(comet.x - run.hero.x)).toBeLessThan(200)
  })
})

describe("the quarrelsome kettle", () => {
  it("throws whoever jumps out of its steam higher", () => {
    const highest = (finds: readonly FindName[]) => {
      const run = fieldWith(finds)
      const { x, y } = run.hero
      play(run, { right: true, dash: true }, 1)
      playUntil(run, isReady)
      run.hero.x = x
      run.hero.vx = 0
      let top = y
      play(run, { jump: true }, 1)
      for (let i = 0; i < 50; i += 1) {
        play(run, { jump: true }, 1)
        top = Math.min(top, run.hero.y)
      }
      return y - top
    }
    expect(highest(["quarrelsomeKettle"])).toBeGreaterThan(highest([]) * 1.2)
  })
})
