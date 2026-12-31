import { play, playUntil } from "../play"
import { hallWith, isHurt, putFoe, putHero, trapIn } from "./stage"
import { PLANS } from "./plans"

const start = () => {
  const { run, trap } = hallWith(PLANS.rug)
  return { run, box: trap.box }
}
type Run = ReturnType<typeof start>["run"]
const until = (run: Run, mood: string) =>
  playUntil(run, () => trapIn(run).mood === mood)

describe("the rug", () => {
  it("rolls over who stays on it, from the far end", () => {
    const { run, box } = start()
    putHero(run, box.left + 200)
    until(run, "strike")
    expect(trapIn(run).way).toBe(-1)
    playUntil(run, isHurt)
  })

  it("can be jumped over", () => {
    const { run, box } = start()
    putHero(run, box.left + 400)
    until(run, "strike")
    // It is so many steps away when it is time to jump.
    const isNear = () => {
      const { at } = trapIn(run)
      return box.right - at * (box.right - box.left) - run.hero.x < 230
    }
    playUntil(run, isNear)
    playUntil(run, () => trapIn(run).mood === "rest", { jump: true })
    expect(isHurt(run)).toBe(false)
  })

  it("has gold swept under it, but only once", () => {
    const { run, box } = start()
    const gold = () =>
      run.rooms[run.at].loot.reduce((sum, { value }) => sum + value, 0)
    putHero(run, box.left + 200)
    run.hero.safeSteps = 9999
    until(run, "strike")
    until(run, "rest")
    const first = gold() + run.gold
    expect(first).toBeGreaterThan(0)
    until(run, "idle")
    until(run, "strike")
    until(run, "rest")
    expect(gold() + run.gold).toBe(first)
  })

  it("rolls foes over as well", () => {
    const { run, box } = start()
    const foe = putFoe(run, box.right - 400)
    const { health } = foe
    putHero(run, box.left + 100)
    playUntil(run, () => foe.health < health)
  })

  it("has a painted chest, which sets it off at once when it is hit", () => {
    const { run, box } = start()
    putHero(run, box.right - 160)
    run.hero.facing = 1
    play(run, { attack: true }, 12)
    expect(trapIn(run).mood).toBe("windup")
    expect(trapIn(run).way).toBe(1)
    expect(run.rooms[run.at].loot).toEqual([])
  })
})
