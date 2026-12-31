import { describe, expect, it } from "vitest"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { heroes } from "@/src/sim/heroes"
import { hurtHero } from "@/src/sim/hurt"
import type { Input } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { alone, foesOf, knackIn, put } from "../knacks/arena"
import { shoot, whatOf } from "../knacks/deeds"

/** It does nothing by itself, and stands so far from her, from edge to middle. */
const still = (run: Run, away: number): Foe => {
  const foe = put(run, "candleback", 0)
  foe.x = run.hero.x + away + Math.sign(away) * (foe.width / 2)
  return Object.assign(foe, { mood: "rest", moodSteps: -10_000 })
}
const facing = (away: number) => {
  const run = alone("grandmother")
  return { run, foe: still(run, away) }
}
const isFree = ({ hero, freeze }: Run) => hero.move === "free" && freeze === 0
const { reach } = heroes.grandmother.stats

const strike = (run: Run, keys: Partial<Input> = {}) => {
  const { step } = run
  const events = play(run, { ...keys, attack: true }, 1)
  events.push(...playUntil(run, isFree))
  return { events, steps: run.step - step }
}
/** What one lunge takes from a foe that stands so far away. */
const lostAt = (away: number) => {
  const { run, foe } = facing(away)
  const { health } = foe
  strike(run)
  return health - foe.health
}
const step = (run: Run, keys: Partial<Input> = {}) => {
  const { x } = run.hero
  play(run, { ...keys, dash: true }, 1)
  playUntil(run, isFree)
  return run.hero.x - x
}

describe("the fencer's lunge", () => {
  it("hits three times as hard with its tip as with its blade", () => {
    expect(lostAt(reach * 0.9)).toBeCloseTo(3 * lostAt(reach * 0.45))
  })

  it("hardly scratches who is too close, and doesn't stop them", () => {
    expect(lostAt(10)).toBeGreaterThan(0)
    expect(lostAt(10)).toBeLessThan(lostAt(reach * 0.9) / 8)
    for (const [away, mood] of [
      [10, "windup"],
      [reach * 0.9, "idle"],
    ] as const) {
      const { run, foe } = facing(away)
      foe.mood = "windup"
      foe.moodSteps = 0
      play(run, { attack: true }, 8)
      expect(foe.mood).toBe(mood)
    }
  })

  it("tells of each hit with the tip, and of no other", () => {
    for (const [part, isTip] of [
      [0.9, true],
      [0.45, false],
      [0, false],
    ] as const) {
      const { events } = strike(facing(reach * part).run)
      expect(whatOf(events).includes("tip")).toBe(isTip)
    }
  })

  it("carries her to a foe that is out of reach, and gets it with the tip", () => {
    expect(lostAt(reach * 1.2)).toBeCloseTo(lostAt(reach * 0.9))
    expect(lostAt(reach * 2)).toBe(0)
  })

  it("stops at the brink", () => {
    const run = alone("grandmother")
    const { hero } = run
    const { grid } = run.rooms[run.at]
    const row = hero.y / CELL - 3
    for (let column = 10; column < 14; column += 1)
      (grid[row] as string[])[column] = "platform"
    Object.assign(hero, { x: 13.4 * CELL, y: row * CELL })
    strike(run)
    expect(hero.y).toBe(row * CELL)
  })

  it("leaves her open for longer when it misses", () => {
    const miss = strike(alone("grandmother")).steps
    expect(strike(facing(reach * 0.9).run).steps).toBeLessThan(miss)
  })

  it("sews with its tip alone", () => {
    for (const [away, knots] of [
      [reach * 0.9, 1],
      [20, 0],
    ]) {
      const { run } = facing(away)
      strike(run)
      expect(knackIn(run, "grandmother").knots).toHaveLength(knots)
    }
  })
})

describe("the fencer on guard", () => {
  it("walks back without turning her back on a foe", () => {
    const { run, foe } = facing(reach * 0.8)
    const { x } = run.hero
    play(run, { left: true }, 10)
    expect(run.hero.x).toBeLessThan(x)
    expect(run.hero.facing).toBe(1)
    const { health } = foe
    strike(run, { left: true })
    expect(foe.health).toBeLessThan(health)
  })

  it("turns round once it is far, or if another is there", () => {
    const { run } = facing(reach)
    play(run, { left: true }, 90)
    expect(run.hero.facing).toBe(-1)

    const between = facing(reach).run
    still(between, -reach)
    play(between, { left: true }, 2)
    expect(between.hero.facing).toBe(-1)
  })
})

describe("the fencer's step", () => {
  it("goes back from the foe, whatever is held", () => {
    for (const keys of [{}, { left: true }, { right: true }]) {
      const { run } = facing(reach)
      expect(step(run, keys)).toBeLessThan(-2 * CELL)
      expect(run.hero.facing).toBe(1)
    }
  })

  it("goes where she wants if nobody is there", () => {
    expect(step(alone("grandmother"), { right: true })).toBeGreaterThan(CELL)
    expect(step(alone("grandmother"), { left: true })).toBeLessThan(-CELL)
  })

  it("takes her out of a blow, but only as it begins", () => {
    const hurtAfter = (steps: number) => {
      const { run } = facing(reach)
      run.hero.safeSteps = 0
      play(run, { dash: true }, 1)
      play(run, {}, steps)
      hurtHero(run, 5, run.hero.x + 10)
      return run.stats.health - run.hero.health
    }
    expect(hurtAfter(1)).toBe(0)
    expect(hurtAfter(30)).toBeGreaterThan(0)
  })

  it("takes her out of a shot as well, and tells of it once", () => {
    const run = alone("grandmother")
    run.hero.safeSteps = 0
    const events = play(run, { dash: true }, 1)
    shoot(run)
    events.push(...play(run, {}, 4))
    expect(run.hero.health).toBe(run.stats.health)
    expect(whatOf(events).filter((what) => what === "evade")).toHaveLength(1)
  })
})

describe("a riposte", () => {
  const riposte = (run: Run) => {
    step(run)
    return strike(run)
  }

  it("is a lunge right after the step, which gets back all that way", () => {
    const { run, foe } = facing(reach * 0.8)
    const { health } = foe
    const { events } = riposte(run)
    expect(whatOf(events)).toContain("riposte")
    expect(health - foe.health).toBeGreaterThan(lostAt(reach * 0.9))
  })

  it("can't wait for long", () => {
    const { run } = facing(reach * 0.8)
    step(run)
    play(run, {}, 40)
    expect(whatOf(strike(run).events)).not.toContain("riposte")
  })

  it("begins before the step is over", () => {
    const { run } = facing(reach * 0.8)
    play(run, { dash: true }, 1)
    play(run, {}, 5)
    play(run, { attack: true }, 1)
    playUntil(run, ({ hero }) => hero.move === "swing", {}, 6)
  })

  it("goes through a guard, and nothing hurts her on her way", () => {
    const run = alone("grandmother")
    const foe = put(run, "buttress", 4)
    Object.assign(foe, { facing: -1, mood: "windup", moodSteps: -10_000 })
    const { health } = foe
    strike(run)
    expect(foe.health).toBe(health)
    Object.assign(run.hero, { x: foe.x - 4 * CELL, vx: 0 })
    step(run)
    play(run, { attack: true }, 3)
    run.hero.safeSteps = 0
    hurtHero(run, 5, foe.x)
    expect(run.hero.health).toBe(run.stats.health)
    playUntil(run, isFree)
    expect(foe.health).toBeLessThan(health)
  })
})

it("lets each third lunge fly on with a charm, also if that is a riposte", () => {
  const { run } = facing(9 * CELL)
  Object.assign(run, { stats: { ...run.stats, charm: 1 } })
  run.hero.swings = 2
  step(run)
  play(run, { attack: true }, 1)
  play(run, {}, 3)
  expect(run.shots.map(({ look }) => look)).toContain("charm")
})

describe("the puppeteer's thread", () => {
  it("fetches a foe to where the tip of her rapier is", () => {
    const { run, foe } = facing(9 * CELL)
    const yarn = knackIn(run, "grandmother")
    for (const isDone of [
      () => yarn.knots.length > 0,
      () => yarn.knots.length === 0,
    ]) {
      play(run, { spell: true }, 1)
      playUntil(run, (now) => isDone() && !yarn.pull && now.freeze === 0)
    }
    const { health } = foe
    strike(run)
    expect(health - foe.health).toBeCloseTo(lostAt(reach * 0.9))
  })

  /** She has thrown a needle up ahead, into the ceiling, and holds on to it. */
  const hanging = () => {
    const run = alone("grandmother")
    const keys = { up: true, right: true, spell: true }
    const isHanging = () =>
      knackIn(run, "grandmother").pull?.kind === "swing" && !run.hero.isGrounded
    playUntil(run, isHanging, keys, 90)
    return run
  }

  it("lifts her off the ground, and she swings from it", () => {
    const run = hanging()
    const { x, y } = run.hero
    let far = x
    let high = y
    play(run, { spell: true }, 90, ({ hero }) => {
      far = Math.max(far, hero.x)
      high = Math.min(high, hero.y)
      return false
    })
    expect(far - x).toBeGreaterThan(4 * CELL)
    expect(y - high).toBeGreaterThan(CELL)
    expect(run.hero.isGrounded).toBe(false)
  })

  it("lets her fly off when she lets go, with her yarn back", () => {
    const run = hanging()
    const isRising = ({ hero }: Run) => hero.vx > 15 && hero.vy < -5
    playUntil(run, isRising, { spell: true, right: true })
    const { x } = run.hero
    play(run, {}, 1)
    expect(run.hero.move).toBe("free")
    playUntil(run, ({ hero }) => hero.isGrounded, { right: true })
    expect(run.hero.x - x).toBeGreaterThan(6 * CELL)
    expect(knackIn(run, "grandmother").knots).toEqual([])
  })

  it("keeps nothing from hurting her there", () => {
    const run = hanging()
    run.hero.safeSteps = 0
    hurtHero(run, 5, run.hero.x + 10)
    expect(run.hero.health).toBeLessThan(run.stats.health)
  })
})

it("is slow, but her tip hits harder than most", () => {
  const { grandmother, bellguard } = heroes
  expect(grandmother.stats.speed).toBeLessThan(bellguard.stats.speed)
  expect(grandmother.stats.jumpSpeed).toBeLessThan(bellguard.stats.jumpSpeed)
  expect(grandmother.stats.health).toBeLessThan(bellguard.stats.health)
  expect(lostAt(reach * 0.9)).toBeGreaterThan(1.5 * bellguard.stats.damage)
  expect(foesOf(facing(0).run)).toHaveLength(1)
})
