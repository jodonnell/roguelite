import { CELL } from "@/src/sim/grid"
import { hitTraps } from "@/src/sim/stepTraps"
import { landingOf, throwOf } from "@/src/sim/traps/upright"
import { farOf, middleOf } from "@/src/sim/traps/trap"
import { play, playUntil } from "../play"
import {
  FLOOR,
  hallWith,
  isHurt,
  putFoe,
  putHero,
  trapIn,
  until,
} from "./stage"
import { PLANS } from "./plans"

type Run = ReturnType<typeof hallWith>["run"]
const GROUND = FLOOR * CELL

const start = () => {
  const { run, trap } = hallWith(PLANS.upright)
  return {
    run,
    under: middleOf(landingOf(trap)),
    beside: middleOf(throwOf(trap)),
  }
}
const strikeCleat = (run: Run) => {
  const { x, y } = farOf(trapIn(run))
  const box = { left: x - 5, right: x + 5, top: y - 5, bottom: y + 5 }
  hitTraps(run, box, { direction: -1, isPlunge: false, struck: [] })
}

describe("the piano over the bed", () => {
  it("comes down on who lies down under it", () => {
    const { run, under } = start()
    putHero(run, under)
    playUntil(run, isHurt)
    expect(trapIn(run).mood).toBe("strike")
  })

  it("lets everybody by who goes on", () => {
    const { run } = start()
    const { left, right } = trapIn(run).box
    putHero(run, left - CELL)
    playUntil(run, ({ hero }) => hero.x > right + CELL, { right: true })
    play(run, {}, 120)
    expect(isHurt(run)).toBe(false)
  })

  it("throws who is on the other pillow far higher than they can jump", () => {
    const highest = (hasPiano: boolean) => {
      const { run, beside } = start()
      putHero(run, beside)
      if (hasPiano) strikeCleat(run)
      else play(run, { jump: true }, 1)
      let top = GROUND
      for (let i = 0; i < 120; i += 1) {
        play(run, { jump: !hasPiano }, 1)
        top = Math.min(top, run.hero.y)
      }
      expect(isHurt(run)).toBe(false)
      return GROUND - top
    }
    expect(highest(true)).toBeGreaterThan(highest(false) * 2)
  })

  it("falls on foes when its rope is cut, and throws up those beside it", () => {
    const { run, under, beside } = start()
    putHero(run, 2 * CELL)
    const crushed = putFoe(run, under)
    const thrown = putFoe(run, beside)
    const { health } = crushed
    strikeCleat(run)
    playUntil(run, () => crushed.health < health, {}, 90)
    playUntil(run, () => thrown.y < GROUND - 2 * CELL, {}, 90)
    expect(isHurt(run)).toBe(false)
  })

  it("is pulled up again, and falls again", () => {
    const { run } = start()
    strikeCleat(run)
    until(run, "rest")
    until(run, "idle")
    expect(trapIn(run).at).toBe(0)
    strikeCleat(run)
    until(run, "strike")
  })
})
