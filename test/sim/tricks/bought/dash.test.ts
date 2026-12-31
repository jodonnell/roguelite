import { describe, expect, it } from "vitest"
import { statsOf } from "@/src/sim/heirs"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import type { UpgradeName } from "@/src/sim/upgrades"
import { play, playUntil } from "@/test/sim/play"
import { doneBy, foesOf, isFree, wearing } from "@/test/sim/tricks/wearing"

/** With a ribbon as well, as nobody has these without it. */
const dashing = (name: UpgradeName, level: number, floor: string) => {
  const run = wearing(name, { level, floor })
  run.levels = { ...run.levels, swallowRibbon: 1 }
  run.stats = statsOf(run.heir, run.levels)
  const foes = [...foesOf(run)]
  for (const foe of foes) foe.health = 10_000
  return { run, foes }
}
const dash = (run: Run) => [
  ...play(run, { dash: true }, 1),
  ...playUntil(run, isFree),
]
const throwAt = (run: Run) =>
  launch(run, {
    look: "ball",
    damage: 10,
    gravity: 0,
    size: 40,
    x: run.hero.x + 200,
    y: run.hero.y - 40,
    vx: -4,
    vy: 0,
  })

describe("the butterfly net", () => {
  const FLOOR = "#.@..........c.#"
  const net = (level: number) => {
    const { run, foes } = dashing("butterflyNet", level, FLOOR)
    throwAt(run)
    dash(run)
    return { run, foe: foes[0] }
  }

  it("turns round what the hero dashes through", () => {
    expect(net(0).run.shots.some(({ isFriendly }) => isFriendly)).toBe(false)
    const { run, foe } = net(1)
    playUntil(run, () => foe.health < 10_000)
  })

  it("gives the dash back, and at last lets three out for one", () => {
    expect(net(1).run.hero.dashRest).toBeGreaterThan(0)
    expect(net(2).run.hero.dashRest).toBeLessThan(net(1).run.hero.dashRest)
    expect(net(3).run.shots).toHaveLength(3)
  })
})

describe("the coat-tail wind", () => {
  it("sweeps a light foe into the next, which hurts both", () => {
    const sweep = (level: number) => {
      const { run, foes } = dashing("slipstream", level, "#..@.b..b......#")
      run.hero.safeSteps = 1000
      dash(run)
      play(run, {}, 30)
      return foes.map(({ health }) => 10_000 - health)
    }
    // The shield of the Bellguard hurts a little by itself.
    const [first, second] = sweep(1)
    expect(first).toBeGreaterThan(sweep(0)[0])
    expect(second).toBeGreaterThan(sweep(0)[1])
    expect(sweep(2)[0]).toBeGreaterThan(first)
  })

  it("goes on by itself at last", () => {
    const gusts = (level: number) => {
      const { run } = dashing("slipstream", level, "#..@...........#")
      dash(run)
      play(run, {}, 2)
      return run.shots.filter(({ look }) => look === "gust").length
    }
    expect(gusts(2)).toBe(0)
    expect(gusts(3)).toBe(1)
  })
})

describe("the held breath", () => {
  const hold = (level: number, mood: "strike" | "rest" = "strike") => {
    const { run, foes } = dashing("heldBreath", level, "#..@...c.......#")
    const [foe] = foes
    throwAt(run)
    play(run, { dash: true }, 1)
    foe.mood = mood
    hurtHero(run, 10, foe.x, { foe })
    return { run, foe }
  }

  it("has all hold still that means the hero harm", () => {
    const { run, foe } = hold(1)
    const [shot] = run.shots
    const { x } = shot
    expect(foe.heldSteps).toBeGreaterThan(0)
    play(run, {}, 5)
    expect(shot.x).toBe(x)
    playUntil(run, () => shot.x !== x || !run.shots.includes(shot))
  })

  it("does nothing if nobody was about to hurt anybody", () => {
    expect(hold(1, "rest").foe.heldSteps).toBe(0)
  })

  it("makes one blow harder, and only one", () => {
    const { run, foe } = hold(1)
    const strike = () => {
      const { health } = foe
      hurtFoe(run, foe, 10, 1, { kind: "swing" })
      play(run, {}, 10)
      return health - foe.health
    }
    const first = strike()
    expect(first).toBeGreaterThan(strike())
  })

  it("rests before it does so again, until the last level", () => {
    const isAgain = (level: number) => {
      const { run, foe } = hold(level)
      playUntil(run, () => foe.heldSteps === 0)
      play(run, {}, 160)
      run.hero.dashRest = 0
      play(run, { dash: true }, 1)
      foe.mood = "strike"
      hurtHero(run, 10, foe.x, { foe })
      return doneBy(run.events, "heldBreath").includes("held")
    }
    expect(isAgain(1)).toBe(false)
    expect(isAgain(3)).toBe(true)
  })
})
