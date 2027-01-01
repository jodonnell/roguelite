import { describe, expect, it } from "vitest"
import { hurtFoe, hurtHero, stingFoe } from "@/src/sim/hurt"
import { createFoe } from "@/src/sim/stepFoes"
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
    const by = { type: "foe", kind: foe.kind }
    expect(hurt).toMatchObject({ foe: foe.id, by })
  })

  it("can't be hit again for a moment", () => {
    const run = untilHurt(runIn(WITH_BEETLE))
    run.rooms[run.at].foes = []
    expect(hurtHero(run, 10, 0)).toBe(false)
    playUntil(run, ({ hero }) => hero.safeSteps === 0)
    expect(hurtHero(run, 10, 0)).toBe(true)
  })

  it("is safe for as long, whether the hit stopped it or not", () => {
    const safeAfter = (poise: number) => {
      const run = runIn(WITH_BEETLE.replace("c", "."), { stats: { poise } })
      play(run, { attack: true }, 3)
      expect(run.hero.move).toBe("swing")
      hurtHero(run, 10, 0)
      expect(run.hero.move).toBe(poise > 0 ? "swing" : "hurt")
      return run.hero.safeSteps
    }
    expect(safeAfter(10)).toBe(safeAfter(0))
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

describe("a sting", () => {
  /** What one takes from this foe if it does that. */
  const stung = (
    kind: Parameters<typeof createFoe>[0],
    doing: Readonly<{ attack?: string; mood?: "idle" | "rest" }>,
  ) => {
    const run = runIn(WITH_BEETLE)
    const foe = Object.assign(createFoe(kind, 99, 0, 0), doing, {
      safeSteps: 0,
    })
    const { health } = foe
    stingFoe(run, foe, 10)
    return health - foe.health
  }

  it("does little to a lord whom blows hardly reach, and more once they do", () => {
    const closed = [
      stung("hundredwight", { mood: "idle", attack: "ready" }),
      stung("huffkin", { mood: "idle", attack: "" }),
      stung("stenotaph", { mood: "idle", attack: "ready" }),
    ]
    const open = [
      stung("hundredwight", { mood: "rest", attack: "over" }),
      stung("huffkin", { mood: "rest", attack: "gust" }),
      stung("stenotaph", { mood: "rest", attack: "caught" }),
    ]
    closed.forEach((taken, i) => {
      expect(taken).toBeGreaterThan(0)
      expect(taken).toBeLessThan(open[i])
    })
  })

  it("goes through the shell of any other foe", () => {
    expect(stung("candleback", { mood: "idle" })).toBe(
      stung("candleback", { mood: "rest" }),
    )
  })
})
