import { middleOf } from "@/src/sim/traps/trap"
import { play, playUntil } from "../play"
import { hallWith, isHurt, putFoe, putHero, trapIn } from "./stage"
import { PLANS } from "./plans"

const open = () => {
  const { run, trap } = hallWith(PLANS.snapfolio)
  play(run, {}, 30)
  return { run, x: middleOf(trap.box) }
}
const moodOf = (run: Parameters<typeof trapIn>[0]) => trapIn(run).mood

describe("the snapfolio", () => {
  it("lies open for as long as nobody steps on it", () => {
    const { run } = open()
    play(run, {}, 600)
    expect(moodOf(run)).toBe("idle")
  })

  it("snaps shut on a hero that stays on it", () => {
    const { run, x } = open()
    putHero(run, x)
    playUntil(run, isHurt)
  })

  it("lets one go that walks on", () => {
    const { run, x } = open()
    putHero(run, x)
    playUntil(run, () => moodOf(run) === "windup")
    playUntil(run, () => moodOf(run) === "rest", { right: true })
    expect(isHurt(run)).toBe(false)
  })

  it("is not woken by a foe, but snaps on it when it is hit", () => {
    const { run, x } = open()
    const foe = putFoe(run, x)
    const { health } = foe
    play(run, {}, 200)
    expect(foe.health).toBe(health)
    // From beside it, where the pages end.
    putHero(run, trapIn(run).box.left - 60)
    run.hero.facing = 1
    run.stats.damage = 0
    play(run, { attack: true }, 2)
    playUntil(run, () => foe.health < health)
    expect(isHurt(run)).toBe(false)
  })

  it("throws up a hero that plunges on it, and snaps under it", () => {
    const { run, x } = open()
    putHero(run, x, 500)
    const events = play(run, { down: true, attack: true }, 90)
    expect(events.map(({ type }) => type)).toContain("bounce")
    expect(isHurt(run)).toBe(false)
  })
})
