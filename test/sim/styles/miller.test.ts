import { describe, expect, it } from "vitest"
import { blowStats, swingPhase } from "@/src/sim/hero"
import { HANDFULS } from "@/src/sim/flour"
import type { FoeName } from "@/src/sim/foes"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { heroes } from "@/src/sim/heroes"
import { stageOf } from "@/src/sim/heroes/styles/miller"
import { hurtHero } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { alone, foesOf, knackIn, put } from "../knacks/arena"
import { shieldTheButtress, standIn } from "@/test/sim/standIn"

shieldTheButtress()

const { stats } = heroes.miller

const isFree = ({ hero }: Run) => hero.move === "free"
const still = (foe: Foe): Foe =>
  Object.assign(foe, { mood: "rest", moodSteps: -10_000 })
const miller = () => alone("miller")
const facing = (kind: FoeName = "candleback", aside = 1.5) => {
  const run = miller()
  return { run, foe: standIn(still(put(run, kind, aside))) }
}
const whatOf = (events: Run["events"]) =>
  events.flatMap((event) => (event.type === "knack" ? [event.what] : []))

/** Holds the attack until the stone is wound up so far, and lets go. */
const windUp = (run: Run, stage: ReturnType<typeof stageOf>) => {
  const events = play(run, { attack: true }, 1)
  events.push(
    ...playUntil(run, ({ hero }) => stageOf(hero, run.stats) === stage, {
      attack: true,
    }),
  )
  return events
}
const strike = (run: Run, stage: ReturnType<typeof stageOf>) => {
  const events = windUp(run, stage)
  events.push(...play(run, {}, 1), ...playUntil(run, isFree))
  return events
}
const taken = (stage: ReturnType<typeof stageOf>) => {
  const { run, foe } = facing()
  const { health, x } = foe
  strike(run, stage)
  return { damage: health - foe.health, far: foe.x - x }
}

describe("the miller's blow", () => {
  it("waits for as long as the key is held, and comes when it is let go", () => {
    const { run, foe } = facing()
    const { health } = foe
    play(run, { attack: true }, 200)
    expect(swingPhase(run.hero, run.stats)).toBe("windup")
    expect(foe.health).toBe(health)
    play(run, {}, 2)
    expect(foe.health).toBeLessThan(health)
  })

  it("is worth more, the longer he waits: a shove, a heave, a quake", () => {
    const [shove, heave, quake] = [
      taken("shove"),
      taken("heave"),
      taken("quake"),
    ]
    expect(shove.damage).toBeGreaterThan(0)
    expect(heave.damage).toBe(stats.damage)
    expect(heave.damage).toBeGreaterThan(shove.damage * 2)
    expect(quake.damage).toBeGreaterThan(heave.damage * 2)
  })

  it("is the one that was approved, if he holds it back for as long as that took", () => {
    const { run, foe } = facing()
    const { health } = foe
    play(run, { attack: true }, 13)
    expect(foe.health).toBe(health)
    play(run, {}, 1)
    expect(health - foe.health).toBe(20)
    expect(run.freeze).toBe(5)
    // As it was, less what the stun has taken of it.
    expect(foe.vx).toBeGreaterThan(18)
  })

  it("shoves whoever is near out of the way at once, if it is only tapped", () => {
    const { run, foe } = facing()
    const { x } = foe
    play(run, { attack: true }, 1)
    const { step } = run
    playUntil(run, () => foe.vx > 0)
    expect(run.step - step).toBeLessThan(stats.windup / 2)
    play(run, {}, 40)
    expect(foe.x - x).toBeGreaterThan(CELL)
  })

  it("leaves him no more tired in full than a push does", () => {
    const restAfter = (stage: ReturnType<typeof stageOf>) => {
      const run = miller()
      windUp(run, stage)
      const inRest = (now: Run) =>
        swingPhase(now.hero, blowStats(now.hero, now.stats)) === "recovery"
      playUntil(run, inRest)
      const { step } = run
      playUntil(run, isFree)
      return run.step - step
    }
    expect(restAfter("quake")).toBe(restAfter("shove"))
    expect(restAfter("heave")).toBeGreaterThan(restAfter("quake"))
  })

  it("turns with him while he waits", () => {
    const run = miller()
    windUp(run, "heave")
    play(run, { attack: true, left: true }, 1)
    expect(run.hero.facing).toBe(-1)
  })

  it("says when it is wound up further", () => {
    expect(whatOf(windUp(miller(), "quake"))).toEqual(["wound", "full"])
  })

  it("gets through a guard, but only in full", () => {
    const against = (stage: ReturnType<typeof stageOf>) => {
      const { run, foe } = facing("buttress")
      // It stands there and holds its shield up.
      Object.assign(foe, { facing: -1, mood: "idle", stunSteps: 999 })
      const { health } = foe
      strike(run, stage)
      return health - foe.health
    }
    expect(against("heave")).toBe(0)
    expect(against("quake")).toBeGreaterThan(stats.damage)
  })

  it("throws a foe into those behind it, in full, also one that falls by it", () => {
    for (const health of [1, 10_000]) {
      const hurt = (stage: ReturnType<typeof stageOf>) => {
        const { run, foe } = facing()
        foe.health = health
        // Beyond the reach of the stone, and of what shakes the floor.
        const other = still(put(run, "candleback", 6.5))
        const before = other.health
        strike(run, stage)
        return before - other.health
      }
      expect(hurt("heave")).toBe(0)
      expect(hurt("quake")).toBeGreaterThan(0)
    }
  })

  it("shakes the floor on both sides of him, in full", () => {
    const run = miller()
    const behind = still(put(run, "candleback", -3))
    const flying = still(put(run, "biter", -3, 3))
    const [low, high] = [behind.health, flying.health]
    expect(whatOf(strike(run, "quake"))).toContain("quake")
    expect(behind.health).toBeLessThan(low)
    expect(flying.health).toBe(high)
  })

  it("shakes no floor in the air", () => {
    const run = miller()
    run.hero.y -= 7 * CELL
    run.hero.isGrounded = false
    // As if he had waited for long.
    play(run, { attack: true }, 6)
    run.hero.charge = 200
    expect(whatOf(play(run, {}, 3))).not.toContain("quake")
  })

  describe("held back, as somebody hits him", () => {
    const GREAT = stats.poise * 3
    /** He is hit as hard as this, with his stone up so far. */
    const hitAt = (stage: ReturnType<typeof stageOf>, damage = GREAT) => {
      const run = miller()
      windUp(run, stage)
      run.hero.safeSteps = 0
      const { health } = run.hero
      hurtHero(run, damage, run.hero.x + 10)
      return { run, lost: health - run.hero.health }
    }

    it("doesn't come down, once it is up", () => {
      expect(hitAt("heave").run.hero.move).toBe("swing")
      expect(hitAt("quake").run.hero.move).toBe("swing")
    })

    it("takes some of the hit, and not all of it", () => {
      const free = miller()
      free.hero.safeSteps = 0
      hurtHero(free, GREAT, free.hero.x + 10)
      const { lost } = hitAt("heave")
      expect(lost).toBeGreaterThan(0)
      expect(lost).toBeLessThan(free.stats.health - free.hero.health)
    })

    it("is full at once, and tells so", () => {
      const { run } = hitAt("heave")
      expect(stageOf(run.hero, run.stats)).toBe("quake")
      expect(whatOf(run.events)).toContain("braced")
      expect(whatOf(play(run, {}, 12))).toContain("quake")
    })

    it("is knocked down as it is only just picked up, or already let go", () => {
      const early = miller()
      play(early, { attack: true }, 2)
      const late = miller()
      windUp(late, "heave")
      play(late, {}, 3)
      for (const run of [early, late]) {
        run.hero.safeSteps = 0
        hurtHero(run, GREAT, run.hero.x + 10)
        expect(run.hero.move).toBe("hurt")
        expect(whatOf(run.events)).not.toContain("braced")
      }
    })
  })

  it("isn't stopped by a small hit on its way, and leaves him safe for a shorter time", () => {
    const after = (damage: number) => {
      const run = miller()
      windUp(run, "heave")
      play(run, {}, 3)
      run.hero.safeSteps = 0
      hurtHero(run, damage, run.hero.x + 10)
      return run.hero
    }
    const [small, great] = [after(stats.poise), after(stats.poise + 1)]
    expect(small.move).toBe("swing")
    expect(great.move).toBe("hurt")
    expect(small.safeSteps).toBeGreaterThan(0)
    expect(small.safeSteps).toBeLessThan(great.safeSteps)
  })

  it("lets a small hit stop him while he does nothing", () => {
    const run = miller()
    run.hero.safeSteps = 0
    hurtHero(run, 5, run.hero.x + 10)
    expect(run.hero.move).toBe("hurt")
  })

  it("comes down as heavy as it is wound up, if down is held in the air", () => {
    const far = (steps: number) => {
      const run = miller()
      const foe = still(put(run, "candleback", 4))
      const { health } = foe
      play(run, { attack: true }, steps)
      run.hero.y -= 3 * CELL
      run.hero.isGrounded = false
      play(run, { attack: true }, 1)
      const events = play(run, { down: true }, 1)
      expect(run.hero.move).toBe("plunge")
      events.push(...playUntil(run, isFree), ...play(run, {}, 1))
      return { shakes: whatOf(events).includes("quake"), foe, health }
    }
    const light = far(stats.windup)
    expect(light.shakes).toBe(false)
    expect(light.foe.health).toBe(light.health)
    const full = far(stats.windup * 3)
    expect(full.shakes).toBe(true)
    expect(full.foe.health).toBeLessThan(full.health)
  })

  it("gets whoever flies where the stone goes over his head", () => {
    const run = miller()
    windUp(run, "heave")
    const foe = standIn(still(put(run, "biter", 1.5, 3.2)))
    const { health } = foe
    play(run, {}, 2)
    expect(foe.health).toBeLessThan(health)
  })

  it("shakes the floor when he plunges", () => {
    const run = miller()
    const foe = still(put(run, "candleback", 2))
    const { health } = foe
    run.hero.y -= 3 * CELL
    run.hero.isGrounded = false
    play(run, { attack: true, down: true }, 1)
    playUntil(run, isFree)
    play(run, {}, 1)
    expect(foe.health).toBeLessThan(health)
  })
})

describe("flour for the miller's blow", () => {
  it("can be thrown while he waits, and he waits on", () => {
    const run = miller()
    windUp(run, "heave")
    play(run, { attack: true, spell: true }, 1)
    expect(knackIn(run, "miller").clouds).toHaveLength(1)
    expect(knackIn(run, "miller").handfuls).toBe(HANDFULS - 1)
    expect(run.hero.move).toBe("swing")
  })

  it("is ground by a full blow, a whole handful of it, and by others in part", () => {
    const after = (stage: ReturnType<typeof stageOf>) => {
      const { run } = facing()
      knackIn(run, "miller").handfuls = 0
      strike(run, stage)
      return knackIn(run, "miller").handfuls
    }
    expect(after("heave")).toBe(0)
    expect(after("quake")).toBe(1)
  })

  it("goes up harder and further by a full blow", () => {
    const boom = (stage: ReturnType<typeof stageOf>) => {
      const run = miller()
      play(run, { spell: true }, 1)
      play(run, {}, 24)
      const events = [...strike(run, stage), ...play(run, {}, 30)].filter(
        (event) => event.type === "knack",
      )
      return events.find(({ what }) => what === "boom")!.force
    }
    expect(boom("quake")).toBeGreaterThan(boom("heave") * 1.2)
  })
})

describe("the miller's roll", () => {
  const roll = (run: Run, steps: number, keys = {}) =>
    play(run, { dash: true, ...keys }, steps)

  it("goes on for as long as the key is held, but not for ever", () => {
    const far = (steps: number) => {
      const run = miller()
      run.hero.x = 3 * CELL
      const from = run.hero.x
      roll(run, steps)
      playUntil(run, isFree)
      return run.hero.x - from
    }
    expect(far(1)).toBeGreaterThan(3 * CELL)
    expect(far(50)).toBeGreaterThan(far(1) * 1.4)
    expect(far(500)).toBe(far(150))
  })

  it("is hard to turn round", () => {
    const run = miller()
    roll(run, 12)
    const { x } = run.hero
    roll(run, 6, { left: true })
    expect(run.hero.vx).toBeGreaterThan(0)
    expect(run.hero.x).toBeGreaterThan(x + CELL)
  })

  it("runs small foes over, and they do him no harm", () => {
    const run = miller()
    const foes = [2, 4].map((aside) => still(put(run, "candleback", aside)))
    run.hero.safeSteps = 0
    const { x, health } = run.hero
    roll(run, 40)
    expect(run.hero.health).toBe(health)
    expect(run.hero.x).toBeGreaterThan(x + 4 * CELL)
    for (const foe of foes) expect(foe.health).toBeLessThan(10_000)
  })

  it("is stopped by one that is as heavy as he is", () => {
    const run = miller()
    const foe = still(put(run, "omnibus", 4))
    run.hero.safeSteps = 0
    const { health } = run.hero
    const events = roll(run, 40)
    expect(whatOf(events)).toContain("crash")
    expect(run.hero.x).toBeLessThan(foe.x)
    expect(run.hero.health).toBe(health)
    expect(foe.health).toBeLessThan(10_000)
  })

  it("ends at a wall, and throws him back", () => {
    const run = miller()
    run.hero.x = 27 * CELL
    expect(whatOf(roll(run, 60))).toContain("crash")
    expect(run.hero.move).toBe("free")
  })

  it("rolls off a ledge, and on over the floor", () => {
    const run = miller()
    run.hero.x = 4 * CELL
    run.hero.y -= 2 * CELL
    run.hero.isGrounded = false
    roll(run, 1)
    playUntil(run, ({ hero }) => hero.isGrounded, { dash: true })
    expect(run.hero.move).toBe("dash")
  })

  it("can hop, and rolls on", () => {
    const run = miller()
    run.hero.x = 4 * CELL
    roll(run, 8)
    roll(run, 1, { jump: true })
    expect(run.hero.vy).toBeLessThan(0)
    expect(run.hero.move).toBe("dash")
  })

  it("ends in a blow, if he attacks", () => {
    const run = miller()
    roll(run, 10)
    roll(run, 2, { attack: true })
    expect(run.hero.move).toBe("swing")
    expect(run.hero.vx).toBeGreaterThan(stats.speed)
  })

  describe("winds the stone up", () => {
    const rollFor = (steps: number) => {
      const run = miller()
      run.hero.x = 4 * CELL
      roll(run, steps)
      return run
    }
    const strikeOut = (run: Run) => {
      play(run, { attack: true }, 1)
      return stageOf(run.hero, run.stats)
    }

    it("so that a blow out of it is the heavier, the longer it was", () => {
      expect(strikeOut(rollFor(stats.dashSteps - 1))).toBe("quake")
      expect(strikeOut(rollFor(stats.dashSteps / 2))).toBe("heave")
    })

    it("and brings it down on whoever he rolls up to", () => {
      const run = rollFor(stats.dashSteps - 1)
      const foe = standIn(still(put(run, "omnibus", 5)))
      const { health } = foe
      const events = play(run, { attack: true }, 1)
      events.push(...playUntil(run, isFree))
      expect(whatOf(events)).toContain("quake")
      expect(health - foe.health).toBeGreaterThan(stats.damage * 2)
    })

    it("and says so on the way", () => {
      const run = miller()
      run.hero.x = 4 * CELL
      expect(whatOf(roll(run, stats.dashSteps - 1))).toEqual(["wound", "full"])
    })

    it("also if he has just bounced off somebody", () => {
      const run = miller()
      run.hero.x = 4 * CELL
      still(put(run, "omnibus", 14))
      const events = roll(run, 1)
      events.push(
        ...playUntil(run, ({ hero }) => hero.move !== "dash", { dash: true }),
      )
      play(run, {}, 3)
      expect(strikeOut(run)).toBe("quake")
    })

    it("but not for long after it", () => {
      const run = rollFor(1)
      playUntil(run, isFree)
      play(run, {}, 30)
      expect(strikeOut(run)).toBe("shove")
    })
  })

  it("still lays a row of flour", () => {
    const run = miller()
    roll(run, 4)
    roll(run, 20, { spell: true })
    expect(knackIn(run, "miller").clouds.length).toBeGreaterThan(2)
  })
})

it("is the toughest and the slowest of all, and hits hardest", () => {
  for (const [name, other] of Object.entries(heroes)) {
    if (name === "miller") continue
    expect(other.stats.health).toBeLessThan(stats.health / 1.2)
    expect(other.stats.speed).toBeGreaterThan(stats.speed)
    expect(
      other.stats.jumpSpeed ** 2 / other.stats.gravity,
    ).toBeGreaterThanOrEqual(stats.jumpSpeed ** 2 / stats.gravity)
  }
  expect(foesOf(miller())).toEqual([])
})
