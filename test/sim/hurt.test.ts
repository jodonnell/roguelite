import { describe, expect, it } from "vitest"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "./play"

const WITH_BEETLE = `
################
#..............#
#..............#
#..............#
#..............#
#.....@....c...#
################
`
const isHurt = ({ hero, stats }: Run) => hero.health < stats.health
const untilHurt = (run: Run) => {
  playUntil(run, isHurt)
  return run
}

describe("a hero that is hit", () => {
  it("loses health when a foe touches it, and is thrown back", () => {
    const run = untilHurt(runIn(WITH_BEETLE))
    const { x } = run.hero
    play(run, { right: true }, 20)
    expect(run.hero.x).toBeLessThan(x)
  })

  it("tells who has hit it", () => {
    const run = untilHurt(runIn(WITH_BEETLE))
    const [foe] = run.rooms[run.at].foes
    const hurt = run.events.find(({ type }) => type === "heroHurt")
    expect(hurt).toMatchObject({ foe: foe.id })
  })

  it("can't be hit again for a moment", () => {
    const run = untilHurt(runIn(WITH_BEETLE))
    run.rooms[run.at].foes = []
    expect(hurtHero(run, 10, 0)).toBe(false)
    playUntil(run, ({ hero }) => hero.safeSteps === 0)
    expect(hurtHero(run, 10, 0)).toBe(true)
  })

  it("is thrown less far if it is heavy", () => {
    const thrown = (weight: number) => {
      const run = runIn(WITH_BEETLE.replace("c", "."), { stats: { weight } })
      const { x } = run.hero
      hurtHero(run, 1, x + 1)
      play(run, {}, 60)
      return x - run.hero.x
    }
    expect(thrown(2)).toBeLessThan(thrown(1))
  })

  it("makes everything stop for an instant, but not the buttons", () => {
    const run = runIn(WITH_BEETLE.replace("c", "."))
    hurtHero(run, 1, 0)
    const { x, y } = run.hero
    play(run, {}, 1)
    expect(run.hero).toMatchObject({ x, y, wasX: x, wasY: y })
    // Pressed and let go while all stands still.
    run.hero.move = "free"
    play(run, { jump: true }, 1)
    play(run, {}, 1)
    const events = playUntil(run, ({ freeze }) => freeze === 0)
    events.push(...play(run, {}, 2))
    expect(events.map(({ type }) => type)).toContain("jump")
  })

  it("falls when its health is gone, and does nothing more", () => {
    const run = runIn(WITH_BEETLE)
    hurtHero(run, run.stats.health * 2, 0)
    expect(run.hero.health).toBe(0)
    expect(run.ending).toBe("fallen")
    play(run, {}, 60)
    const { x } = run.hero
    play(run, { right: true }, 30)
    expect(run.hero.x).toBe(x)
  })

  it("doesn't win after it has fallen, by a firefly still in the air", () => {
    const run = runIn(WITH_BEETLE.replace("c", "X"))
    const [boss] = run.rooms[run.at].foes
    hurtHero(run, run.hero.health * 2, 0)
    hurtFoe(run, boss, boss.health, 1)
    expect(run.ending).toBe("fallen")
    expect(run.rooms[run.at].foes).toContain(boss)
  })
})
