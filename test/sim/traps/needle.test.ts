import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { hitTraps } from "@/src/sim/stepTraps"
import { needleAt } from "@/src/sim/traps/needle"
import { farOf } from "@/src/sim/traps/trap"
import { play, playUntil } from "../play"
import { hallWith, isHurt, putFoe, putHero, trapIn } from "./stage"
import { PLANS } from "./plans"

/** Somebody who has walked so far that the needle is on its way. */
const pulled = () => {
  const { run, trap } = hallWith(PLANS.needle)
  putHero(run, trap.box.left + CELL)
  playUntil(run, () => trapIn(run).mood === "strike", { right: true })
  return run
}
const reel = (run: Run) => {
  const { x, y } = farOf(trapIn(run))
  const box = { left: x - 5, right: x + 5, top: y - 5, bottom: y + 5 }
  hitTraps(run, box, { direction: 1, isPlunge: false, struck: [] })
}

describe("the needle", () => {
  it("sticks in its cushion until somebody pulls the thread", () => {
    const { run } = hallWith(PLANS.needle)
    play(run, {}, 400)
    expect(trapIn(run).mood).toBe("idle")
    expect(trapIn(run).order).toHaveLength(2)
  })

  it("comes along the way that the hero took, and never catches who goes on", () => {
    const run = pulled()
    const before = needleAt(trapIn(run), trapIn(run).at)
    play(run, { right: true }, 40)
    const after = needleAt(trapIn(run), trapIn(run).at)
    expect(after.x).toBeGreaterThan(before.x)
    expect(after.x).toBeLessThan(run.hero.x - 3 * CELL)
    expect(isHurt(run)).toBe(false)
  })

  it("hangs still and does no harm while the hero stands", () => {
    const run = pulled()
    play(run, {}, 200)
    expect(trapIn(run).mood).toBe("rest")
    const { at } = trapIn(run)
    play(run, {}, 200)
    expect(trapIn(run).at).toBe(at)
    expect(isHurt(run)).toBe(false)
  })

  it("meets who turns back on the way that they came", () => {
    const run = pulled()
    play(run, { right: true }, 30)
    playUntil(run, isHurt, { left: true }, 200)
    // It has had its way, and goes back to its cushion.
    playUntil(run, () => trapIn(run).mood === "idle", {}, 60)
    expect(trapIn(run).order).toHaveLength(2)
  })

  it("goes through every foe that the thread went by, once it is reeled in", () => {
    const { run, trap } = hallWith(PLANS.needle)
    putHero(run, trap.box.left + CELL)
    const foes = [6, 9, 12].map((column) => putFoe(run, column * CELL))
    run.hero.safeSteps = 9999
    const isPast = ({ hero }: Run) => hero.x > 20 * CELL
    playUntil(run, isPast, { right: true })
    const health = foes.map((foe) => foe.health)
    play(run, {}, 60)
    const placeOf = () => needleAt(trapIn(run), trapIn(run).at)
    const before = placeOf()
    reel(run)
    playUntil(run, () => trapIn(run).mood === "strike")
    playUntil(run, () => trapIn(run).mood === "rest")
    expect(placeOf().x).toBeGreaterThan(before.x + 4 * CELL)
    expect(
      foes.some((foe, i) => foe.health < health[i] || foe.health <= 0),
    ).toBe(true)
  })
})
