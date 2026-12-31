import { hitTraps } from "@/src/sim/stepTraps"
import { farOf, middleOf } from "@/src/sim/traps/trap"
import { play, playUntil } from "../play"
import { hallWith, isHurt, putFoe, putHero, trapIn } from "./stage"
import { PLANS } from "./plans"

const start = () => {
  const { run, trap } = hallWith(PLANS.usher)
  return { run, box: trap.box, x: middleOf(trap.box) }
}
const pullTassel = (run: ReturnType<typeof start>["run"]) => {
  const { x, y } = farOf(trapIn(run))
  const box = { left: x - 5, right: x + 5, top: y - 5, bottom: y + 5 }
  hitTraps(run, box, { direction: 1, isPlunge: false, struck: [] })
}

describe("the usher", () => {
  it("comes down on who stands about", () => {
    const { run, x } = start()
    putHero(run, x)
    playUntil(run, isHurt)
    expect(trapIn(run).mood).toBe("strike")
  })

  it("lets everybody by who goes on", () => {
    const { run, box } = start()
    putHero(run, box.left - 60)
    playUntil(run, ({ hero }) => hero.x > box.right + 60, { right: true })
    play(run, {}, 200)
    expect(isHurt(run)).toBe(false)
    expect(trapIn(run).mood).toBe("idle")
  })

  it("leaves time to get away once it has had enough", () => {
    const { run, x, box } = start()
    putHero(run, x)
    playUntil(run, () => trapIn(run).mood === "windup")
    playUntil(run, ({ hero }) => hero.x > box.right + 60, { right: true })
    play(run, {}, 60)
    expect(isHurt(run)).toBe(false)
  })

  it("comes down on foes when its tassel is struck", () => {
    const { run, x, box } = start()
    const foe = putFoe(run, x)
    const { health } = foe
    putHero(run, box.left - 200)
    play(run, {}, 120)
    expect(foe.health).toBe(health)
    pullTassel(run)
    playUntil(run, () => foe.health < health, {}, 60)
    expect(isHurt(run)).toBe(false)
  })
})
