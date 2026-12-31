import { describe, expect, it } from "vitest"
import { type FoeName, foes } from "@/src/sim/foes"
import { CELL } from "@/src/sim/grid"
import { createFoe } from "@/src/sim/stepFoes"
import { play, runIn } from "../play"

/** The hero is under a floor, and what flies is over it. */
const ROOM = `
####################
#..................#
#..................#
#..................#
#..................#
####################
#..................#
#..................#
#........@.........#
####################
`
const HOME = { x: 11.5 * CELL, y: 3.5 * CELL }

describe.each(["battledore", "dandelord", "eavesdropper"] as FoeName[])(
  "a %s with a floor between it and the hero",
  (name) => {
    const over = () => {
      const run = runIn(ROOM)
      const foe = createFoe(name, 7, HOME.x, HOME.y)
      run.rooms[run.at].foes = [foe]
      return { run, foe }
    }

    it("doesn't attack through it", () => {
      const { run, foe } = over()
      for (let i = 0; i < 400; i += 1) {
        play(run, {}, 1)
        expect(foe.mood).toBe("idle")
      }
      // Once there is nothing in between, it does.
      Object.assign(run.hero, { x: 8 * CELL, y: 5 * CELL })
      let hasBegun = false
      for (let i = 0; i < 400 && !hasBegun; i += 1) {
        play(run, {}, 1)
        hasBegun = foe.mood === "windup"
      }
      expect(hasBegun).toBe(true)
    })

    it("stays about where it lives, off the floor", () => {
      const { run, foe } = over()
      expect(foes[name].flies).toBe(true)
      for (let i = 0; i < 400; i += 1) {
        play(run, {}, 1)
        expect(foe.isGrounded).toBe(false)
        expect(Math.abs(foe.x - HOME.x)).toBeLessThan(CELL)
      }
    })
  },
)
