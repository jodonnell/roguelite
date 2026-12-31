import { CELL } from "@/src/sim/grid"
import { middleOf } from "@/src/sim/traps/trap"
import { play, playUntil } from "../play"
import { FLOOR, hallWith, isHurt, putFoe, putHero, trapIn } from "./stage"
import { PLANS } from "./plans"

const start = () => {
  const { run, trap } = hallWith(PLANS.quarterhand)
  return { run, x: middleOf(trap.box) }
}
type Run = ReturnType<typeof start>["run"]
const angleOf = (run: Run) => trapIn(run).at
const untilStrike = (run: Run) =>
  playUntil(run, () => trapIn(run).mood === "strike")

describe("the quarter hand", () => {
  it("goes round by ticks, and stands still between them", () => {
    const { run } = start()
    const from = angleOf(run)
    untilStrike(run)
    expect(angleOf(run)).toBeCloseTo(from, 1)
    playUntil(run, () => trapIn(run).mood === "idle")
    const next = angleOf(run)
    expect(next).toBeGreaterThan(from)
    play(run, {}, 30)
    expect(angleOf(run)).toBe(next)
  })

  it("hits who stands where it sweeps, and nobody while it stands", () => {
    const { run, x } = start()
    putHero(run, x + 40)
    play(run, {}, 30)
    expect(isHurt(run)).toBe(false)
    playUntil(run, isHurt)
    expect(trapIn(run).mood).toBe("strike")
  })

  it("goes back over the foes when it is hit", () => {
    const { run, x } = start()
    playUntil(run, () => trapIn(run).mood === "idle" && angleOf(run) > 1.5)
    // It points down now. The foe is on the side that it has come from.
    const foe = putFoe(run, x + 2.5 * CELL, FLOOR * CELL - 60)
    const { health } = foe
    putHero(run, x - 100)
    run.hero.facing = 1
    run.stats.damage = 0
    play(run, { attack: true }, 3)
    playUntil(run, () => trapIn(run).mood === "strike", {}, 40)
    expect(trapIn(run).way).toBe(-1)
    playUntil(run, () => foe.health < health, {}, 30)
  })
})
