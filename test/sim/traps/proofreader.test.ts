import { CELL } from "@/src/sim/grid"
import { play, playUntil } from "../play"
import { FLOOR, hallWith, isHurt, putFoe, putHero, trapIn } from "./stage"
import { PLANS } from "./plans"

const start = () => {
  const { run, trap } = hallWith(PLANS.proofreader)
  const { left, right } = trap.box
  putHero(run, (left + right) / 2)
  return { run, box: trap.box }
}
type Run = ReturnType<typeof start>["run"]
const until = (run: Run, mood: string) =>
  playUntil(run, () => trapIn(run).mood === mood)

describe("the proofreader", () => {
  it("strikes out a hero that stays on its line", () => {
    const { run } = start()
    playUntil(run, isHurt)
    expect(trapIn(run).mood).toBe("strike")
  })

  it("keeps to the line that it has underlined, and misses who jumps", () => {
    const { run } = start()
    until(run, "windup")
    const { goal } = trapIn(run)
    playUntil(run, () => trapIn(run).moodSteps > 44)
    playUntil(run, () => trapIn(run).mood === "rest", { jump: true })
    expect(trapIn(run).goal).toBe(goal)
    expect(isHurt(run)).toBe(false)
  })

  it("strikes out the foes on that line as well", () => {
    const { run, box } = start()
    const near = putFoe(run, box.left + 300)
    const far = putFoe(run, box.right - 300)
    const high = putFoe(run, box.left + 600, (FLOOR - 5) * CELL, "dingle")
    const before = [near, far, high].map(({ health }) => health)
    for (const foe of [near, far]) foe.health = 99
    until(run, "strike")
    until(run, "rest")
    expect(near.health).toBeLessThan(99)
    expect(far.health).toBeLessThan(99)
    expect(high.health).toBe(before[2])
  })

  it("reads nothing that isn't on its page", () => {
    const { run, box } = start()
    putHero(run, box.left - 60)
    play(run, {}, 600)
    expect(trapIn(run).mood).toBe("idle")
  })

  it("is dazed by a blow for longer than it rests", () => {
    const { run, box } = start()
    putHero(run, box.left + 150)
    playUntil(run, () => trapIn(run).mood === "windup")
    run.hero.facing = -1
    play(run, { attack: true }, 10)
    expect(trapIn(run).mood).toBe("rest")
    play(run, {}, 180)
    expect(trapIn(run).mood).toBe("rest")
    expect(isHurt(run)).toBe(false)
  })
})
