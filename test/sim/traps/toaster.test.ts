import { middleOf } from "@/src/sim/traps/trap"
import { play, playUntil } from "../play"
import { hallWith, isHurt, putFoe, putHero, trapIn } from "./stage"
import { PLANS } from "./plans"

const start = () => {
  const { run, trap } = hallWith(PLANS.toaster)
  return { run, box: trap.box, x: middleOf(trap.box) }
}

describe("the toaster", () => {
  it("hits who stands on it when the toast is done", () => {
    const { run, x } = start()
    putHero(run, x)
    playUntil(run, isHurt)
    expect(trapIn(run).mood).toBe("strike")
  })

  it("can be walked under while the toast is in the air", () => {
    const { run, box } = start()
    playUntil(run, () => trapIn(run).mood === "strike")
    // It comes running, and is under it when the toast is over its head.
    putHero(run, box.left - 110)
    run.hero.vx = run.stats.speed
    playUntil(run, ({ hero }) => hero.x > box.right + 40, { right: true })
    expect(isHurt(run)).toBe(false)
  })

  it("throws its toast at foes when its lever is hit", () => {
    const { run, box, x } = start()
    const foe = putFoe(run, x)
    const { health } = foe
    putHero(run, box.right + 100)
    run.hero.facing = -1
    run.stats.damage = 0
    play(run, { attack: true }, 3)
    playUntil(run, () => foe.health < health, {}, 60)
    expect(foe.vy).toBeLessThan(0)
  })
})
