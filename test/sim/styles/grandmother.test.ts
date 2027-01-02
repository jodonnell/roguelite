import { describe, expect, it } from "vitest"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { heroes } from "@/src/sim/heroes"
import { holdAbove } from "@/src/sim/heroes/knacks/yarn/needle"
import {
  isRiposte,
  mayAnswer,
  TIP_FROM,
} from "@/src/sim/heroes/styles/grandmother"
import { hurtHero } from "@/src/sim/hurt"
import type { Input } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { alone, foesOf, knackIn, put } from "../knacks/arena"
import { shoot, whatOf } from "../knacks/deeds"
import { shieldTheButtress, standIn } from "@/test/sim/standIn"

shieldTheButtress()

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

/** It strikes at where she stands: it lunges, or something of it flies there. */
const strikeAtHer = (run: Run, foe: Foe) => {
  const way = Math.sign(run.hero.x - foe.x)
  Object.assign(foe, { mood: "strike", moodSteps: 0, vx: way * 8 })
}

describe("the fencer's lunge", () => {
  it("stands as many blows as the doorward does, as she is as near to them", () => {
    const standsOf = ({ health, tender }: { health: number; tender: number }) =>
      health / tender
    const { grandmother, doorward, bellguard } = heroes
    const hers = standsOf(grandmother.stats)
    expect(hers).toBeGreaterThan(0.9 * standsOf(doorward.stats))
    expect(hers).toBeLessThan(standsOf(bellguard.stats))
  })

  it("hits three times as hard with its tip as with its blade", () => {
    expect(lostAt(reach * 0.9)).toBeCloseTo(3 * lostAt(reach * 0.45))
  })

  it("has its tip from the middle of the rapier on, where that gets to them", () => {
    // The lunge takes her a little nearer before it gets there.
    expect(lostAt(reach * 0.6)).toBeCloseTo(lostAt(reach * 0.9))
  })

  it("shoves who is too close out to where its tip is, and has them reel", () => {
    for (const away of [0, reach * 0.3]) {
      const { run, foe } = facing(away)
      Object.assign(foe, { mood: "rest", moodSteps: 0 })
      play(run, { attack: true }, 8)
      expect(foe.mood).toBe("idle")
      playUntil(run, isFree)
      const gap = Math.abs(foe.x - run.hero.x) - foe.width / 2
      expect(gap).toBeGreaterThan(reach * TIP_FROM)
      expect(gap).toBeLessThan(reach)
    }
  })

  it("has her leap back from who is too heavy to be shoved", () => {
    const run = alone("grandmother")
    const foe = put(run, "tollcrab", 3)
    Object.assign(foe, { mood: "rest", attack: "nip", moodSteps: -10_000 })
    foe.y = run.hero.y
    foe.x = run.hero.x + foe.width / 2 + 20
    const { x } = run.hero
    strike(run)
    expect(x - run.hero.x).toBeGreaterThan(CELL)
    expect(run.hero.facing).toBe(1)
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

describe("the fencer from above", () => {
  it("comes down with her tip first, and it pings", () => {
    const run = alone("grandmother")
    const foe = still(run, 0)
    foe.x = run.hero.x
    Object.assign(run.hero, { y: run.hero.y - 4 * CELL, isGrounded: false })
    const { health } = foe
    const events = play(run, { down: true, attack: true }, 1)
    events.push(...playUntil(run, () => foe.health < health, { down: true }))
    expect(health - foe.health).toBeGreaterThan(0.7 * lostAt(reach * 0.9))
    expect(whatOf(events)).toContain("tip")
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

  it("keeps her out of a blow that has missed her, for all of the step", () => {
    const { run, foe } = facing(reach)
    run.hero.safeSteps = 0
    play(run, { dash: true }, 1)
    strikeAtHer(run, foe)
    foe.x = run.hero.x + 30
    play(run, {}, run.stats.dashSteps - 2)
    expect(run.hero.move).toBe("dash")
    hurtHero(run, 5, run.hero.x + 10)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("lets nothing get her as long as she may answer, and no longer", () => {
    const { run, foe } = facing(reach)
    run.hero.safeSteps = 0
    play(run, { dash: true }, 1)
    strikeAtHer(run, foe)
    play(run, {}, run.stats.dashSteps + 2)
    expect(run.hero.move).toBe("free")
    hurtHero(run, 5, run.hero.x + 10)
    expect(run.hero.health).toBe(run.stats.health)
    foe.mood = "rest"
    play(run, {}, 40)
    hurtHero(run, 5, run.hero.x + 10)
    expect(run.hero.health).toBeLessThan(run.stats.health)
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

/** She steps out of a blow, or back from nobody's. */
const stepOut = (run: Run, foe?: Foe) => {
  run.hero.safeSteps = 0
  const events = play(run, { dash: true }, 1)
  if (foe) {
    strikeAtHer(run, foe)
    foe.x = run.hero.x + run.hero.facing * 40
    events.push(...play(run, {}, 2))
    Object.assign(foe, { mood: "rest", moodSteps: -10_000, vx: 0 })
  }
  events.push(...playUntil(run, isFree))
  return events
}

describe("a riposte", () => {
  it("is a lunge right after a step out of a blow, which gets back all that way", () => {
    const { run, foe } = facing(reach * 0.8)
    const { health } = foe
    expect(whatOf(stepOut(run, foe))).toContain("evade")
    const { events } = strike(run)
    expect(whatOf(events)).toContain("riposte")
    // It has to be earned, so it is by far the strongest that she has.
    expect(health - foe.health).toBeGreaterThan(2 * lostAt(reach * 0.9))
  })

  it("bites in full wherever it gets to them, as they come to her", () => {
    const lost = [reach * 0.9, 20].map((away) => {
      const { run, foe } = facing(away)
      const { health } = foe
      mayAnswer(run.hero)
      strike(run)
      return health - foe.health
    })
    expect(lost[1]).toBeCloseTo(lost[0])
  })

  it("heals her a little, once for each, and never beyond all her health", () => {
    const healedFrom = (health: number) => {
      const { run, foe } = facing(reach * 0.8)
      still(run, reach * 0.6)
      stepOut(run, foe)
      run.hero.health = health
      const { events } = strike(run)
      expect(whatOf(events)).toContain("riposte")
      return { by: run.hero.health - health, told: whatOf(events) }
    }
    const { health } = heroes.grandmother.stats
    const wounded = healedFrom(health / 2)
    expect(wounded.by).toBeGreaterThan(0)
    expect(wounded.by).toBeLessThan(health / 10)
    expect(wounded.told.filter((what) => what === "mend")).toHaveLength(1)
    const whole = healedFrom(health)
    expect(whole.by).toBe(0)
    expect(whole.told).not.toContain("mend")

    const { run } = facing(reach * 0.8)
    run.hero.health = health / 2
    strike(run)
    expect(run.hero.health).toBe(health / 2)
  })

  it("has to be earned: after a step back from nothing it is a plain lunge", () => {
    const { run } = facing(reach * 0.8)
    const events = play(run, { dash: true }, 1)
    events.push(...playUntil(run, isFree), ...strike(run).events)
    expect(whatOf(events)).not.toContain("evade")
    expect(whatOf(events)).not.toContain("riposte")
  })

  it("is earned by a step back from who winds up at her, once for each wind-up", () => {
    const run = alone("grandmother")
    // No blow has it forget what it was about to do.
    const foe = put(run, "tollcrab", 5)
    const windsUp = { mood: "windup", attack: "nip", moodSteps: -10_000 }
    Object.assign(foe, { ...windsUp, y: run.hero.y })
    const stepAndStrike = () => {
      const x = foe.x - foe.width / 2 - reach * 0.8
      Object.assign(run.hero, { x, dashRest: 0, safeSteps: 100 })
      const events = play(run, { dash: true }, 1)
      events.push(...playUntil(run, isFree), ...strike(run).events)
      return whatOf(events)
    }
    expect(stepAndStrike()).toContain("riposte")
    expect(stepAndStrike()).not.toContain("riposte")
    foe.mood = "rest"
    play(run, {}, 30)
    Object.assign(foe, windsUp)
    expect(stepAndStrike()).toContain("riposte")
  })

  it("isn't earned by who winds up far away", () => {
    const { run, foe } = facing(reach * 2)
    Object.assign(foe, { mood: "windup", moodSteps: -10_000 })
    const events = play(run, { dash: true }, 1)
    events.push(...playUntil(run, isFree))
    expect(whatOf(events)).not.toContain("evade")
  })

  it("is earned again as the blow falls, if she has waited for that", () => {
    const { run, foe } = facing(reach * 0.8)
    Object.assign(foe, { mood: "windup", moodSteps: -10_000 })
    run.hero.safeSteps = 0
    play(run, { dash: true }, 1)
    play(run, {}, 24)
    strikeAtHer(run, foe)
    foe.x = run.hero.x + 60
    play(run, {}, 1)
    hurtHero(run, 5, foe.x)
    expect(run.hero.health).toBe(run.stats.health)
    expect(whatOf(strike(run).events)).toContain("riposte")
  })

  it("isn't earned by a blow that was never meant for her", () => {
    const { run, foe } = facing(7 * CELL)
    Object.assign(standIn(foe), { mood: "strike", moodSteps: -10_000, vx: 9 })
    const events = play(run, { dash: true }, 1)
    events.push(...playUntil(run, isFree), ...strike(run).events)
    expect(whatOf(events)).not.toContain("evade")
    expect(whatOf(events)).not.toContain("riposte")
  })

  it("is earned as well by a blow that falls where she stood a moment ago", () => {
    const { run, foe } = facing(reach)
    const { x } = run.hero
    play(run, { dash: true }, 1)
    playUntil(run, isFree)
    strikeAtHer(run, foe)
    foe.x = x + 30
    expect(whatOf(play(run, {}, 2))).toContain("evade")
    expect(whatOf(strike(run).events)).toContain("riposte")
  })

  it("is earned by a blow that falls a little short of her as well", () => {
    const evadesAt = (away: number) => {
      const run = alone("grandmother")
      play(run, { dash: true }, 1)
      shoot(run)
      const x = run.hero.x + run.hero.width / 2 + away
      Object.assign(run.shots[0], { x: x + run.shots[0].width / 2, vx: 0 })
      return whatOf(play(run, {}, 2)).includes("evade")
    }
    expect(evadesAt(1.5 * CELL)).toBe(true)
    expect(evadesAt(4 * CELL)).toBe(false)
  })

  it("is still earned half a second after her step, and by a blow two cells off", () => {
    const run = alone("grandmother")
    const { x } = run.hero
    play(run, { dash: true }, 1)
    playUntil(run, isFree)
    play(run, {}, 27)
    shoot(run)
    const at = x + run.hero.width / 2 + 2 * CELL + run.shots[0].width / 2
    Object.assign(run.shots[0], { x: at, vx: 0 })
    expect(whatOf(play(run, {}, 2))).toContain("evade")
  })

  it("is earned by a shot", () => {
    const run = alone("grandmother")
    run.hero.safeSteps = 0
    play(run, { dash: true }, 1)
    shoot(run)
    play(run, {}, 2)
    playUntil(run, isFree)
    play(run, { attack: true }, 1)
    expect(isRiposte(run.hero)).toBe(true)
  })

  it("is earned for one step only", () => {
    const { run, foe } = facing(reach * 0.8)
    stepOut(run, foe)
    strike(run)
    playUntil(run, ({ hero }) => hero.dashRest === 0 && hero.move === "free")
    stepOut(run)
    expect(whatOf(strike(run).events)).not.toContain("riposte")
  })

  it("can't wait for long", () => {
    const { run, foe } = facing(reach * 0.8)
    stepOut(run, foe)
    play(run, {}, 40)
    expect(whatOf(strike(run).events)).not.toContain("riposte")
  })

  it("begins before the step is over", () => {
    const { run, foe } = facing(reach * 0.8)
    play(run, { dash: true }, 1)
    strikeAtHer(run, foe)
    foe.x = run.hero.x + 40
    play(run, {}, 5)
    play(run, { attack: true }, 1)
    playUntil(run, ({ hero }) => hero.move === "swing", {}, 6)
    expect(isRiposte(run.hero)).toBe(true)
  })

  it("gives her the step back at once if it hits, so that she can go on", () => {
    const { run, foe } = facing(reach * 0.8)
    stepOut(run, foe)
    expect(run.hero.dashRest).toBeGreaterThan(0)
    strike(run)
    expect(run.hero.dashRest).toBe(0)
    expect(whatOf(stepOut(run, foe))).toContain("evade")

    const missing = facing(reach * 0.8)
    stepOut(missing.run, missing.foe)
    missing.foe.x += 9 * CELL
    play(missing.run, { attack: true }, 1)
    playUntil(missing.run, ({ hero }) => hero.move === "swing")
    expect(missing.run.hero.dashRest).toBeGreaterThan(0)
  })

  it("keeps her safe from a lord that she has hit, as that runs on", () => {
    const answered = (kind: "tollcrab" | "candleback") => {
      const run = alone("grandmother")
      const foe = put(run, kind, 3)
      Object.assign(foe, { mood: "rest", attack: "nip", moodSteps: -10_000 })
      // Some would come in from above.
      foe.y = run.hero.y
      const { health } = foe
      run.hero.safeSteps = 0
      mayAnswer(run.hero)
      play(run, { attack: true }, 1)
      playUntil(run, () => foe.health < health)
      return run.hero.safeSteps
    }
    expect(answered("tollcrab")).toBeGreaterThan(0)
    // Anybody else lies there dazed.
    expect(answered("candleback")).toBe(0)
  })

  it("goes through a guard, and nothing hurts her on her way", () => {
    const run = alone("grandmother")
    const foe = put(run, "buttress", 4)
    const isGuarding = { facing: -1, mood: "windup", moodSteps: -10_000 }
    Object.assign(foe, isGuarding)
    const { health } = foe
    strike(run)
    expect(foe.health).toBe(health)
    Object.assign(run.hero, { x: foe.x - 4 * CELL, vx: 0 })
    stepOut(run, foe)
    Object.assign(foe, isGuarding)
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
  play(run, { dash: true }, 1)
  shoot(run)
  playUntil(run, isFree)
  play(run, { attack: true }, 1)
  play(run, {}, 3)
  expect(run.shots.map(({ look }) => look)).toContain("charm")
})

/** Its ceiling is far out of her reach. */
const HIGH_HALL = `${"#".repeat(20)}
${`#${".".repeat(18)}#\n`.repeat(20)}#...@${".".repeat(14)}#
${"#".repeat(20)}`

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

  it("is seen beforehand where a throw upwards would hold, if it would", () => {
    const run = alone("grandmother")
    const keys = { up: true, right: true }
    play(run, keys, 1)
    const at = holdAbove(run, knackIn(run, "grandmother"))
    expect(at).not.toBeNull()
    playUntil(
      run,
      () => knackIn(run, "grandmother").knots.length > 0,
      { ...keys, spell: true },
      40,
    )
    const [knot] = knackIn(run, "grandmother").knots
    expect(Math.hypot(knot.x - at!.x, knot.y - at!.y)).toBeLessThan(CELL)

    // Nobody aims, or there is nothing so near that it could hold in.
    play(run, {}, 1)
    expect(holdAbove(run, knackIn(run, "grandmother"))).toBeNull()
    const high = alone("grandmother", HIGH_HALL)
    play(high, { up: true }, 1)
    expect(holdAbove(high, knackIn(high, "grandmother"))).toBeNull()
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
