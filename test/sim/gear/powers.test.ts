import { describe, expect, it } from "vitest"
import { setNames, WHOLE } from "@/src/sim/gear"
import { MOST_READY } from "@/src/sim/gear/powers/lastFair"
import { MOST_FEATHERS } from "@/src/sim/gear/powers/latePost"
import { DOOR_REST, DOOR_SHUTS } from "@/src/sim/gear/powers/nightPorter"
import { HELD_STEPS } from "@/src/sim/gear/powers/sundayBell"
import { LAMP_REACH, LAMP_STEPS } from "@/src/sim/gear/powers/lamplighter"
import { freshSpell } from "@/src/sim/conjure"
import { createKnack } from "@/src/sim/knack"
import { CELL } from "@/src/sim/grid"
import { hurtHero } from "@/src/sim/hurt"
import { spillGold } from "@/src/sim/loot"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { lossOf, putFoe } from "@/test/sim/finds/field"
import { play, playUntil } from "@/test/sim/play"
import { inField } from "./dress"

const SOME = 2
const isFree = ({ hero, freeze }: Run) => hero.move === "free" && freeze === 0
const swing = (run: Run) => {
  playUntil(run, isFree)
  play(run, { attack: true }, 1)
  return playUntil(run, isFree)
}
/** What one swing takes from a foe that stands right before the hero. */
const blowOf = (run: Run, foe = putFoe(run, 90)) => {
  const { health } = foe
  swing(run)
  return health - foe.health
}
const fell = (run: Run) => {
  putFoe(run, 90, { health: 1 })
  swing(run)
}
/** Hits the hero, who has nothing to hatch from. */
const hurt = (run: Run, damage: number) => {
  run.hero.safeSteps = 0
  hurtHero(run, damage, run.hero.x + 10)
}
const plain = blowOf(inField("nightPorter", 0))

describe("one piece of a set", () => {
  it.each(setNames)("does nothing yet: %s", (set) => {
    const run = inField(set, 1)
    run.hero.health = 5
    play(run, {}, HELD_STEPS)
    expect(blowOf(run)).toBeCloseTo(plain)
    run.hero.health = 5
    hurt(run, 1)
    expect(run.hero.health).toBe(4)
  })
})

describe("the Night Porter", () => {
  const waiting = (count: number) => {
    const run = inField("nightPorter", count)
    play(run, {}, DOOR_SHUTS + 5)
    return run
  }

  it("shuts a door before who stands still, and that takes one blow", () => {
    const run = waiting(SOME)
    const { health } = run.hero
    hurt(run, 10)
    expect(run.hero.health).toBe(health)
    hurt(run, 10)
    expect(run.hero.health).toBeLessThan(health)
  })

  it("shuts none before who is on its way", () => {
    const run = inField("nightPorter", SOME)
    play(run, { right: true }, DOOR_SHUTS)
    play(run, { left: true }, DOOR_SHUTS)
    expect(run.gear.powers.hasDoor).toBe(false)
  })

  it("needs a while for the next door", () => {
    const run = waiting(SOME)
    hurt(run, 10)
    play(run, {}, DOOR_SHUTS + 20)
    expect(run.gear.powers.hasDoor).toBe(false)
    play(run, {}, DOOR_REST)
    expect(run.gear.powers.hasDoor).toBe(true)
  })

  it("throws it open if all is worn, at all who are near", () => {
    const run = waiting(WHOLE)
    const near = putFoe(run, 150)
    const far = putFoe(run, 800)
    hurt(run, 10)
    expect(lossOf(near)).toBeGreaterThan(plain)
    expect(lossOf(far)).toBe(0)
  })
})

describe("the Late Post", () => {
  it("gets faster and harder with each foe that falls, up to a point", () => {
    const run = inField("latePost", SOME)
    const { speed } = run.stats
    fell(run)
    play(run, {}, 20)
    const once = run.stats.speed
    expect(once).toBeGreaterThan(speed)
    for (let i = 0; i < MOST_FEATHERS + 3; i += 1) {
      fell(run)
      play(run, {}, 20)
    }
    expect(run.gear.powers.feathers).toBe(MOST_FEATHERS)
    expect(run.stats.speed).toBeGreaterThan(once)
    expect(blowOf(run)).toBeGreaterThan(plain)
  })

  it("loses it all by one hit", () => {
    const run = inField("latePost", SOME)
    const { speed } = run.stats
    fell(run)
    play(run, {}, 20)
    run.hero.safeSteps = 0
    putFoe(run, 0)
    play(run, {}, 20)
    expect(run.gear.powers.feathers).toBe(0)
    expect(run.stats.speed).toBeCloseTo(speed)
  })

  it("sends a letter on ahead with each swing, if all is worn", () => {
    const sent = (count: number) => {
      const run = inField("latePost", count)
      const far = putFoe(run, 420)
      swing(run)
      play(run, {}, 40)
      return lossOf(far)
    }
    expect(sent(SOME)).toBe(0)
    expect(sent(WHOLE)).toBeGreaterThan(0)
  })
})

describe("the Sunday Bell", () => {
  it("strikes harder at who has not been hit yet", () => {
    const run = inField("sundayBell", SOME)
    expect(blowOf(run)).toBeGreaterThan(plain)
    const other = inField("sundayBell", SOME)
    const { health } = kindOf("sloshpot")
    expect(blowOf(other, putFoe(other, 90, { health: health - 1 }))).toBe(plain)
  })

  it("rings with the first blow after a long rest, and only then", () => {
    const run = inField("sundayBell", WHOLE)
    const foe = putFoe(run, 90)
    const soon = blowOf(run, foe)
    foe.x = run.hero.x + 90
    play(run, {}, HELD_STEPS)
    const beside = putFoe(run, -200)
    const events = swing(run)
    expect(lossOf(foe)).toBeGreaterThan(soon * 3)
    expect(lossOf(beside)).toBeGreaterThan(0)
    expect(
      events.filter((one) => one.type === "power" && one.what === "rings"),
    ).toHaveLength(1)
    const before = beside.health
    foe.x = run.hero.x + 90
    swing(run)
    expect(beside.health).toBe(before)
  })

  it("keeps the blow for who swings into the air", () => {
    const run = inField("sundayBell", WHOLE)
    play(run, {}, HELD_STEPS)
    swing(run)
    expect(blowOf(run)).toBeGreaterThan(plain * 3)
  })
})

describe("the Lamplighter", () => {
  it("has a found spell back sooner", () => {
    const run = inField("lamplighter", SOME)
    const other = inField("lamplighter", 1)
    for (const one of [run, other]) {
      one.spell = { ...freshSpell("springCabbage"), effort: 0 }
      putFoe(one, 90)
      swing(one)
    }
    expect(other.spell?.effort).toBeGreaterThan(0)
    expect(run.spell?.effort).toBeGreaterThan(other.spell?.effort ?? 0)
  })

  /** What each hero can do by itself lights the lamp. */
  const withKnack = (count: number) => {
    const run = inField("lamplighter", count)
    run.hero.knack = createKnack(run.heir.hero, run.stats)
    return run
  }

  it("leaves a lamp that shoots fireflies by itself, until it is out", () => {
    const run = withKnack(WHOLE)
    const foe = putFoe(run, 420)
    play(run, { spell: true }, 2)
    expect(run.gear.powers.lamp).not.toBeNull()
    playUntil(run, () => lossOf(foe) > 0, {}, 200)
    // Hits hold the time still, and so it burns a little longer.
    const events = play(run, {}, LAMP_STEPS * 2)
    const sparks = (all: typeof events) =>
      all.filter((one) => one.type === "power" && one.what === "spark").length
    expect(sparks(events)).toBeGreaterThan(3)
    expect(sparks(play(run, {}, 200))).toBe(0)
  })

  it("puts it down a step behind, but not into a wall", () => {
    const run = withKnack(WHOLE)
    const { x, width } = run.hero
    play(run, { spell: true }, 2)
    expect(run.gear.powers.lamp?.x).toBeLessThan(x - width / 2)

    const other = withKnack(WHOLE)
    other.hero.x = CELL + other.hero.width / 2
    play(other, { spell: true }, 2)
    expect(other.gear.powers.lamp?.x).toBeGreaterThan(CELL)
  })

  it("lets the lamp stand while the hero is in its light", () => {
    const run = withKnack(WHOLE)
    play(run, { spell: true }, 2)
    const first = run.gear.powers.lamp
    playUntil(run, isFree)
    play(run, {}, 90)
    run.hero.x += LAMP_REACH / 2
    play(run, { spell: true }, 2)
    expect(run.gear.powers.lamp).toBe(first)
  })

  it("lights none if the knack was not to be had", () => {
    const run = inField("lamplighter", WHOLE)
    play(run, { spell: true }, 2)
    play(run, {}, 90)
    expect(run.gear.powers.lamp).toBeNull()
  })

  it("leaves one for a found spell too", () => {
    const run = inField("lamplighter", WHOLE)
    run.spell = freshSpell("springCabbage")
    play(run, { conjure: true }, 2)
    expect(run.gear.powers.lamp).not.toBeNull()
  })
})

describe("the Last Fair", () => {
  it("has the coins it picks up fly at foes", () => {
    const run = inField("lastFair", SOME)
    spillGold(run, 2, run.hero.x, run.hero.y - 60)
    playUntil(run, ({ gear }) => gear.powers.coins === 2)
    // Nobody is there yet to throw them at.
    play(run, {}, 60)
    expect(run.gear.powers.coins).toBe(2)
    const far = putFoe(run, 420)
    playUntil(run, () => lossOf(far) > 0, {}, 100)
    playUntil(run, ({ gear }) => gear.powers.coins === 0)
  })

  it("never has its hands fuller than full", () => {
    const run = inField("lastFair", SOME)
    for (let i = 0; i < 3; i += 1) {
      spillGold(run, 40, run.hero.x, run.hero.y - 60)
      play(run, {}, 90)
    }
    expect(run.gear.powers.coins).toBe(MOST_READY)
    expect(run.gold).toBeGreaterThan(MOST_READY)
  })

  it("throws one more with each swing that hits, if all is worn", () => {
    const thrown = (count: number, away: number) => {
      const run = inField("lastFair", count)
      putFoe(run, away)
      putFoe(run, 500)
      return swing(run).filter(
        (one) => one.type === "power" && one.what === "throw",
      ).length
    }
    expect(thrown(SOME, 90)).toBe(0)
    expect(thrown(WHOLE, 90)).toBe(1)
    expect(thrown(WHOLE, 700)).toBe(0)
  })
})

describe("the Small Hours", () => {
  it("strikes harder with little health left", () => {
    const run = inField("smallHours", SOME)
    expect(blowOf(run)).toBeCloseTo(plain)
    const other = inField("smallHours", SOME)
    other.hero.health = other.stats.health * 0.4
    expect(blowOf(other)).toBeGreaterThan(plain)
  })

  it("gets some back with a hit, but only then", () => {
    const run = inField("smallHours", WHOLE)
    run.hero.health = 10
    putFoe(run, 90)
    swing(run)
    expect(run.hero.health).toBeGreaterThan(10)
    const other = inField("smallHours", WHOLE)
    const { health } = other.stats
    other.hero.health = health * 0.9
    putFoe(other, 90)
    swing(other)
    expect(other.hero.health).toBe(health * 0.9)
  })
})
