import { CELL } from "@/src/sim/grid"
import { middleOf } from "@/src/sim/traps/trap"
import { play, playUntil } from "../play"
import { hallWith, isHurt, putFoe, putHero, trapIn } from "./stage"
import { PLANS } from "./plans"

const start = () => {
  const { run, trap } = hallWith(PLANS.lens)
  return { run, box: trap.box, x: middleOf(trap.box) }
}
type Run = ReturnType<typeof start>["run"]
const until = (run: Run, mood: string) =>
  playUntil(run, () => trapIn(run).mood === mood)

describe("the burning glass", () => {
  it("finds a hero that stands still, and burns it", () => {
    const { run, x } = start()
    putHero(run, x + 3 * CELL)
    playUntil(run, isHurt)
    expect(trapIn(run).mood).toBe("strike")
  })

  it("burns where it has stopped, and misses who walks on", () => {
    const { run, x } = start()
    putHero(run, x + 3 * CELL)
    until(run, "windup")
    const { at } = trapIn(run)
    playUntil(run, () => trapIn(run).mood === "rest", { left: true })
    expect(trapIn(run).at).toBe(at)
    expect(isHurt(run)).toBe(false)
  })

  it("burns foes that the hero has led it to", () => {
    const { run, x } = start()
    const foe = putFoe(run, x + 3 * CELL)
    const { health } = foe
    putHero(run, x + 3 * CELL)
    run.hero.safeSteps = 9999
    playUntil(run, () => foe.health < health)
  })

  it("tips over when it is hit, and burns on the other side", () => {
    const { run, box, x } = start()
    const foe = putFoe(run, x - 3 * CELL)
    const { health } = foe
    trapIn(run).at = 3 * CELL
    putHero(run, x + 120, box.top + 150)
    run.hero.facing = -1
    play(run, { attack: true }, 10)
    expect(trapIn(run).at).toBeLessThan(-100)
    playUntil(run, () => foe.health < health, {}, 90)
  })
})
