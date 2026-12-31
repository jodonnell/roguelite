import { CELL } from "@/src/sim/grid"
import { NO_INPUT } from "@/src/sim/input"
import { hitTraps } from "@/src/sim/stepTraps"
import { slatesOf } from "@/src/sim/traps/snore"
import { farOf } from "@/src/sim/traps/trap"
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

const start = () => hallWith(PLANS.snore).run
/** Builds a chimney that is three cells high, with its left side at this column. */
const build = (run: Run, column: number) => {
  for (let row = FLOOR - 3; row < FLOOR; row += 1) {
    run.rooms[run.at].grid[row][column] = "solid"
  }
}
const tickle = (run: Run) => {
  const { x, y } = farOf(trapIn(run))
  const box = { left: x - 5, right: x + 5, top: y - 5, bottom: y + 5 }
  hitTraps(run, box, { direction: -1, isPlunge: false, struck: [] })
}

describe("the wind that snores", () => {
  it("blows along whoever stands in the open", () => {
    const run = start()
    run.hero.safeSteps = 999
    until(run, "strike")
    putHero(run, 14 * CELL)
    const { x } = run.hero
    play(run, {}, 20)
    expect(run.hero.x).toBeGreaterThan(x)
  })

  it("lets who runs against it get on all the same", () => {
    const run = start()
    run.hero.safeSteps = 999
    until(run, "strike")
    putHero(run, 20 * CELL)
    play(run, { left: true }, 40)
    expect(run.hero.x).toBeLessThan(20 * CELL)
  })

  it("leaves who is behind a chimney alone", () => {
    const run = start()
    build(run, 13)
    putHero(run, 15 * CELL)
    until(run, "strike")
    playUntil(run, () => trapIn(run).mood !== "strike")
    expect(run.hero.x).toBe(15 * CELL)
    expect(isHurt(run)).toBe(false)
  })

  it("carries a jump much farther than legs do", () => {
    const farthest = (isWindy: boolean) => {
      const run = start()
      run.hero.safeSteps = 999
      if (isWindy) until(run, "strike")
      putHero(run, 7 * CELL)
      play(run, { right: true, jump: true }, 3)
      playUntil(run, ({ hero }) => hero.isGrounded, { right: true, jump: true })
      return run.hero.x - 7 * CELL
    }
    expect(farthest(true)).toBeGreaterThan(farthest(false) * 2)
  })

  it("sends its slates into whoever is in their way", () => {
    const run = start()
    const [column] = PLANS.snore.loose![1]
    until(run, "windup")
    putHero(run, (column + 4) * CELL)
    playUntil(run, isHurt)
    expect(trapIn(run).mood).toBe("strike")
  })

  it("has its slates smash at a chimney, and not go through", () => {
    const run = start()
    build(run, 20)
    run.hero.safeSteps = 999
    putHero(run, 22 * CELL)
    until(run, "strike")
    let isSeen = false
    playUntil(run, () => {
      const [, low] = slatesOf(trapIn(run))
      isSeen ||= low.isFlying
      if (low.isFlying) expect(low.x).toBeLessThan(20 * CELL)
      return trapIn(run).mood !== "strike"
    })
    expect(isSeen).toBe(true)
  })

  it("sneezes at once when its nose is struck", () => {
    const run = start()
    putHero(run, 2 * CELL)
    play(run, {}, 5)
    expect(trapIn(run).mood).toBe("idle")
    tickle(run)
    expect(trapIn(run).mood).toBe("windup")
    const { step } = run
    until(run, "strike")
    const other = start()
    until(other, "windup")
    const from = other.step
    until(other, "strike")
    expect(run.step - step).toBeLessThan(other.step - from)
  })

  it("blows foes along, and its slates hit them", () => {
    const run = start()
    putHero(run, 2 * CELL)
    const foe = putFoe(run, 21 * CELL)
    const { x, health } = foe
    tickle(run)
    playUntil(run, () => foe.health < health)
    expect(foe.x).toBeGreaterThan(x)
    expect(isHurt(run)).toBe(false)
  })

  it("gives its prize once, to whoever comes flying", () => {
    const run = start()
    const [column, row] = PLANS.snore.prize!
    putHero(run, (column + 0.5) * CELL, (row + 1) * CELL)
    play(run, NO_INPUT, 1)
    expect(trapIn(run).isSpent).toBe(true)
    const all = run.rooms[run.at].loot.length
    expect(all).toBeGreaterThan(0)
    putHero(run, (column + 0.5) * CELL, (row + 1) * CELL)
    play(run, NO_INPUT, 1)
    expect(run.events.some(({ type }) => type === "trap")).toBe(false)
  })

  it("doesn't blow up who plunges", () => {
    const run = start()
    until(run, "strike")
    putHero(run, 14 * CELL, GROUND - 6 * CELL)
    run.hero.safeSteps = 999
    play(run, { down: true, attack: true }, 16)
    expect(run.hero.y).toBeGreaterThan(GROUND - 5 * CELL)
  })
})
