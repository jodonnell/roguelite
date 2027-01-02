import { describe, expect, it } from "vitest"
import type { FoeName } from "@/src/sim/foes"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL, isStoneAt } from "@/src/sim/grid"
import { statsOf } from "@/src/sim/heirs"
import { heroes } from "@/src/sim/heroes"
import { gatherSteps, isGathered } from "@/src/sim/heroes/styles/foxglove"
import type { Input } from "@/src/sim/input"
import { hurtHero } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import type { Levels } from "@/src/sim/upgrades"
import { alone, foesOf, knackIn, put } from "../knacks/arena"
import { plantAt, whatOf } from "../knacks/deeds"
import { play, playUntil } from "../play"
import { shieldTheButtress, standIn } from "@/test/sim/standIn"

shieldTheButtress()

/*
 * The witch fights from afar. A tap throws a small light, and holding the key
 * gathers a large one. Her flowers split the one and make the other grow. What is
 * near she can only push away, and she doesn't dash but is somewhere else.
 */

const { stats } = heroes.foxglove
const LONG_HALL = `
################################################################
#..............................................................#
#..............................................................#
#..............................................................#
#..............................................................#
#..............................................................#
#..............................................................#
#..............................................................#
#..............................................................#
#..............................................................#
#..............................................................#
#..............................................................#
#..............................................................#
#..............................................................#
#..............................................................#
#..............................................................#
#......................@.......................................#
################################################################
`
const STAIRS = String.raw`
############
#..........#
#..........#
#..........#
#..........#
#....@../###
#....../####
#...../#####
#..../######
############
`
const witch = () => alone("foxglove", LONG_HALL)
const gardenOf = (run: Run) => knackIn(run, "foxglove")
const boltsOf = (run: Run) => gardenOf(run).bolts
/** A foe that does nothing at all. */
const calm = (
  run: Run,
  aside: number,
  above = 0,
  kind: FoeName = "candleback",
) =>
  Object.assign(standIn(put(run, kind, aside, above)), {
    mood: "rest",
    moodSteps: -1e6,
  }) as Foe
const lost = (foe: Foe) => 10_000 - foe.health

/** Taps the key, until the light has left the lantern. */
const tap = (run: Run, keys: Partial<Input> = {}) => {
  const events = play(run, { ...keys, attack: true }, 1)
  events.push(...play(run, keys, run.stats.windup))
  return events
}
const isFull = (events: Run["events"]) => whatOf(events).includes("full")
/** Holds it for as long as something still gathers, and lets go. */
const gather = (run: Run, keys: Partial<Input> = {}) => {
  let isReady = false
  const events = playUntil(
    run,
    () => (isReady ||= isFull(run.events)),
    { ...keys, attack: true },
    200,
  )
  events.push(...play(run, keys, 2))
  return events
}
const settle = (run: Run) =>
  playUntil(run, () => run.hero.move === "free" && boltsOf(run).length === 0)

describe("a light from her lantern", () => {
  it("flies ahead, and hits who is far from her", () => {
    const run = witch()
    const foe = calm(run, 7)
    tap(run)
    expect(boltsOf(run)).toHaveLength(1)
    expect(lost(foe)).toBe(0)
    settle(run)
    expect(lost(foe)).toBeGreaterThan(0)
  })

  it("flies the way that is held, also up and slanting", () => {
    const wayOf = (keys: Partial<Input>) => {
      const run = witch()
      tap(run, keys)
      const [{ vx, vy }] = boltsOf(run)
      return [Math.sign(Math.round(vx)), Math.sign(Math.round(vy))]
    }
    expect(wayOf({})).toEqual([1, 0])
    expect(wayOf({ left: true })).toEqual([-1, 0])
    expect(wayOf({ up: true })).toEqual([0, -1])
    expect(wayOf({ up: true, right: true })).toEqual([1, -1])
    // There is only the floor.
    expect(wayOf({ down: true })).toEqual([1, 0])
  })

  it("flies down from the air, and lifts her a little", () => {
    const run = witch()
    run.hero.y -= 8 * CELL
    run.hero.isGrounded = false
    play(run, {}, 10)
    const { vy } = run.hero
    tap(run, { down: true })
    expect(boltsOf(run)[0].vy).toBeGreaterThan(0)
    expect(run.hero.vy).toBeLessThan(vy)
    expect(run.hero.vy).toBeLessThan(0)
  })

  describe("from the edge of a ledge", () => {
    /** She stands on a ledge that ends so many cells ahead of her, over a deep hall. */
    const onLedge = (ahead: number) => {
      const ledge = `#${"#".repeat(22 + ahead)}${".".repeat(40 - ahead)}#`
      const rows = LONG_HALL.trim().split("\n")
      const hero = rows.findIndex((row) => row.includes("@"))
      rows[hero - 6] = rows[hero]
      rows[hero - 5] = ledge
      rows[hero] = rows[1]
      return alone("foxglove", rows.join("\n"))
    }

    it("flies slanting down to whoever is below", () => {
      const run = onLedge(1)
      const foe = calm(run, 5, -5)
      for (let i = 0; i < 2; i += 1) {
        tap(run, { down: true, right: true })
        settle(run)
      }
      expect(lost(foe)).toBeGreaterThan(0)
    })

    it("flies ahead where the floor would be in its way", () => {
      const run = onLedge(6)
      tap(run, { down: true, right: true })
      expect(boltsOf(run)[0]).toMatchObject({ vy: 0 })
    })
  })

  it("goes out before it is across a screen", () => {
    const run = witch()
    const [near, far] = [calm(run, 8), calm(run, 18)]
    for (let i = 0; i < 6; i += 1) {
      tap(run)
      settle(run)
    }
    expect(lost(near)).toBeGreaterThan(0)
    far.x = run.hero.x + 18 * CELL
    near.x = run.hero.x - 4 * CELL
    gather(run)
    settle(run)
    expect(lost(far)).toBe(0)
  })

  it.each([
    ["small", tap],
    ["large", gather],
  ])("fades as it flies, so that a %s one pays from near", (_, cast) => {
    const lostAt = (aside: number, hasFlower = false) => {
      const run = witch()
      const foe = calm(run, aside)
      if (hasFlower) {
        const { x, y } = run.hero
        plantAt(run, { x: x + (aside - 2) * CELL, y })
        gardenOf(run).flowers[0].isOpen = false
      }
      cast(run)
      settle(run)
      return lost(foe)
    }
    const [near, far] = [lostAt(3), lostAt(10)]
    expect(far).toBeGreaterThan(0)
    expect(near).toBeGreaterThan(far * 1.5)
    // But a flower beside the foe lights it anew.
    expect(lostAt(10, true)).toBeGreaterThan(near)
  })

  it("ends at a wall", () => {
    const run = witch()
    run.hero.x = 60 * CELL
    tap(run)
    expect(boltsOf(run)).toHaveLength(1)
    expect(settle(run).length).toBeGreaterThan(0)
  })

  it("comes three times in a row, and then the lantern has to catch its breath", () => {
    const run = witch()
    const pauses = [1, 2, 3, 4].map(() => {
      const { step } = run
      tap(run)
      playUntil(run, ({ hero }) => hero.move === "free")
      return run.step - step
    })
    const [first, second, third, fourth] = pauses
    expect(second).toBe(first)
    expect(third).toBeGreaterThan(first * 1.5)
    expect(fourth).toBe(first)
  })

  it("stops nobody if it is small, and throws them back if it is large", () => {
    const speedAfter = (cast: typeof tap) => {
      const run = witch()
      const foe = calm(run, 6)
      cast(run)
      playUntil(run, () => lost(foe) > 0)
      return { speed: foe.vx, stun: foe.stunSteps }
    }
    expect(speedAfter(tap)).toEqual({ speed: 0, stun: 0 })
    const large = speedAfter(gather)
    expect(large.speed).toBeGreaterThan(0)
    expect(large.stun).toBeGreaterThan(0)
  })

  it("flies on if it fells somebody, as bright as it was lit", () => {
    const lostBehind = (health: number) => {
      const run = witch()
      const [first, second] = [calm(run, 6), calm(run, 9)]
      first.health = health
      tap(run)
      settle(run)
      return lost(second)
    }
    expect(lostBehind(10_000)).toBe(0)
    const run = witch()
    const alone = calm(run, 9)
    tap(run)
    settle(run)
    expect(lostBehind(1)).toBeGreaterThan(lost(alone))
  })

  it("breaks jars on its way", () => {
    const run = alone("foxglove", LONG_HALL.replace("@.......", "@.....o."))
    expect(run.rooms[run.at].props).toHaveLength(1)
    for (let i = 0; i < 4; i += 1) {
      tap(run)
      settle(run)
    }
    expect(run.rooms[run.at].props).toHaveLength(0)
  })
})

describe("holding the key", () => {
  it("gathers a light that takes far more, and goes through all in its way", () => {
    const damageBy = (cast: typeof tap) => {
      const run = witch()
      const foes = [calm(run, 5), calm(run, 7)]
      cast(run)
      settle(run)
      return foes.map(lost)
    }
    const small = damageBy(tap)
    const large = damageBy(gather)
    expect(small[1]).toBe(0)
    expect(large[0]).toBeGreaterThan(small[0] * 2.5)
    expect(large[1]).toBeGreaterThan(0)
  })

  it("lets her walk meanwhile, but slowly", () => {
    const goes = (attack: boolean) => {
      const run = witch()
      const { x } = run.hero
      play(run, { attack, right: true }, 30)
      return run.hero.x - x
    }
    expect(goes(true)).toBeGreaterThan(goes(false) * 0.3)
    expect(goes(true)).toBeLessThan(goes(false) * 0.8)
  })

  it("is all in vain if she is hit", () => {
    const run = witch()
    play(run, { attack: true }, 30)
    run.hero.safeSteps = 0
    hurtHero(run, 1, run.hero.x + 10)
    playUntil(run, ({ hero }) => hero.move === "free")
    expect(boltsOf(run)).toHaveLength(0)
    tap(run)
    expect(boltsOf(run)[0].isFull).toBe(false)
  })

  it("brings her down with the lantern first, if she is in the air and holds down", () => {
    const run = witch()
    const foe = calm(run, 0)
    run.hero.y -= 7 * CELL
    run.hero.isGrounded = false
    playUntil(run, ({ hero }) => hero.move === "plunge", {
      down: true,
      attack: true,
    })
    playUntil(run, () => run.hero.vy < -5, { down: true, attack: true })
    expect(lost(foe)).toBeGreaterThan(0)
  })

  it("starts anew by itself after she has blinked", () => {
    const run = witch()
    play(run, { attack: true }, 20)
    play(run, { attack: true, dash: true }, 1)
    expect(run.hero.move).toBe("dash")
    const events = play(run, { attack: true }, 80)
    expect(isFull(events)).toBe(true)
  })
})

describe("whoever is close to her", () => {
  it("is pushed away, and hardly hurt", () => {
    const run = witch()
    const foe = calm(run, 1.4)
    tap(run)
    expect(boltsOf(run)).toHaveLength(0)
    expect(foe.vx).toBeGreaterThan(5)
    const pushed = lost(foe)
    foe.x = run.hero.x + 6 * CELL
    foe.health = 10_000
    settle(run)
    tap(run)
    settle(run)
    expect(pushed).toBeGreaterThan(0)
    expect(pushed).toBeLessThan(lost(foe))
  })

  it("feels it more if a large light had gathered, but less than that light", () => {
    const run = witch()
    const foe = calm(run, 1.4)
    tap(run)
    const light = lost(foe)
    settle(run)
    foe.x = run.hero.x + 1.4 * CELL
    Object.assign(foe, { mood: "rest", moodSteps: -10_000 })
    foe.health = 10_000
    const gathering = gatherSteps(run.stats) + run.stats.windup + 2
    playUntil(
      run,
      ({ hero }) => isGathered(hero, run.stats),
      { attack: true },
      gathering,
    )
    play(run, {}, 3)
    expect(boltsOf(run)).toHaveLength(0)
    expect(lost(foe)).toBeGreaterThan(1.5 * light)
    expect(lost(foe)).toBeLessThan(2 * run.stats.damage)
  })
})

describe("a flower in the way of a light", () => {
  const withFlower = () => {
    const run = witch()
    const { x, y } = run.hero
    plantAt(run, { x: x + 4 * CELL, y })
    const [flower] = gardenOf(run).flowers
    flower.isOpen = false
    return { run, flower }
  }

  it("splits a small one, also in the air above it", () => {
    const { run } = withFlower()
    tap(run)
    const events = playUntil(run, () => boltsOf(run).length > 1)
    expect(whatOf(events)).toContain("split")
    const ways = boltsOf(run).map(({ vy }) => Math.sign(Math.round(vy)))
    expect(ways.toSorted()).toEqual([-1, 0, 1].toSorted())
    // Not again and again.
    play(run, {}, 5)
    expect(boltsOf(run).length).toBeLessThanOrEqual(3)
  })

  it("makes a large one larger, which opens it", () => {
    const { run, flower } = withFlower()
    gather(run)
    const [{ size, damage }] = boltsOf(run)
    playUntil(run, () => boltsOf(run)[0].size > size)
    expect(boltsOf(run)).toHaveLength(1)
    expect(boltsOf(run)[0].damage).toBeGreaterThan(damage)
    expect(flower.isOpen).toBe(true)
  })

  it("has a large one get through any guard", () => {
    const hurt = (hasFlower: boolean) => {
      const run = witch()
      const { x, y } = run.hero
      if (hasFlower) plantAt(run, { x: x + 3 * CELL, y })
      const foe = calm(run, 7, 0, "buttress")
      Object.assign(foe, { facing: -1, mood: "idle", stunSteps: 1e6 })
      gather(run)
      settle(run)
      return lost(foe)
    }
    expect(hurt(false)).toBe(0)
    expect(hurt(true)).toBeGreaterThan(0)
  })

  it("has it fly farther", () => {
    const reaches = (hasFlower: boolean) => {
      const { run } = withFlower()
      if (!hasFlower) gardenOf(run).flowers = []
      tap(run)
      let far = 0
      playUntil(run, () => {
        for (const { x } of boltsOf(run)) far = Math.max(far, x)
        return boltsOf(run).length === 0
      })
      return far
    }
    expect(reaches(true)).toBeGreaterThan(reaches(false) + 2 * CELL)
  })
})

describe("her dash", () => {
  const blink = (run: Run, keys: Partial<Input> = {}) => {
    const events = play(run, { ...keys, dash: true }, 1)
    events.push(...play(run, keys, 1))
    return events
  }

  it("never comes out with her feet in a slope", () => {
    for (let off = 0; off < CELL; off += 0.5) {
      const run = alone("foxglove", STAIRS)
      const { hero } = run
      const { grid } = run.rooms[run.at]
      Object.assign(hero, {
        y: hero.y - CELL + off,
        isGrounded: false,
        coyote: 0,
      })
      blink(run)
      playUntil(run, () => {
        expect(isStoneAt(grid, hero.x, hero.y - 1)).toBe(false)
        return hero.isGrounded
      })
    }
  })

  it("puts her a short way ahead at once, and past whoever is there", () => {
    const run = witch()
    const { x } = run.hero
    const foe = calm(run, 2)
    blink(run)
    expect(run.hero.x).toBeGreaterThan(x + 3 * CELL)
    expect(run.hero.x).toBeGreaterThan(foe.x)
    expect(run.hero.isGrounded).toBe(true)
    playUntil(run, ({ hero }) => hero.move === "free", {}, 15)
  })

  it("puts her into the nearest flower that lies that way", () => {
    const run = witch()
    const { x, y } = run.hero
    for (const aside of [7, 5, -4]) plantAt(run, { x: x + aside * CELL, y })
    blink(run)
    expect(run.hero.x).toBeCloseTo(x + 5 * CELL)
    const back = witch()
    for (const aside of [5, -4]) plantAt(back, { x: x + aside * CELL, y })
    blink(back, { left: true })
    expect(back.hero.x).toBeCloseTo(x - 4 * CELL)
  })

  it("takes her up into a flower as well", () => {
    const run = alone(
      "foxglove",
      LONG_HALL.split("\n")
        .map((row, i) =>
          i === 12 ? row.replace(/\.{40}/, "-".repeat(40)) : row,
        )
        .join("\n"),
    )
    const { x, y } = run.hero
    plantAt(run, { x, y: y - 6 * CELL })
    blink(run, { up: true })
    expect(run.hero.y).toBeLessThan(y - 4 * CELL)
  })

  it("lets nothing hurt her for a moment, and longer with a ribbon", () => {
    const safeFor = (dashIsSafe: boolean) => {
      const run = witch()
      run.hero.safeSteps = 0
      run.stats = { ...run.stats, dashIsSafe }
      blink(run)
      return run.hero.safeSteps
    }
    expect(safeFor(false)).toBeGreaterThan(0)
    expect(safeFor(true)).toBeGreaterThan(safeFor(false))
  })

  it("goes through no wall", () => {
    const run = witch()
    run.hero.x = 61 * CELL
    blink(run)
    expect(run.hero.x).toBeLessThan(63 * CELL)
    expect(run.hero.x).toBeGreaterThanOrEqual(61 * CELL)
  })

  it("leaves fireflies where she stood, which sting who comes after her", () => {
    const run = witch()
    const foe = calm(run, -3)
    const { x } = run.hero
    blink(run)
    expect(gardenOf(run).swarm?.x).toBeCloseTo(x, -1)
    play(run, {}, 5)
    expect(gardenOf(run).swarm?.x).toBeCloseTo(x, -1)
    foe.x = x
    play(run, {}, 3)
    expect(lost(foe)).toBeGreaterThan(0)
    // And then they come after her.
    playUntil(run, () => gardenOf(run).swarm === null)
  })
})

describe("her fiddle", () => {
  it("throws light as well, and sends the fireflies from flower to flower", () => {
    const run = witch()
    const { x, y } = run.hero
    run.weapon = "fiddle"
    run.stats = statsOf(run.heir, {}, { weapon: "fiddle" })
    plantAt(run, { x: x + 4 * CELL, y })
    const events = tap(run)
    events.push(...play(run, {}, 20))
    expect(whatOf(events)).toContain("light")
    expect(whatOf(events)).toContain("send")
  })
})

describe("her upgrades", () => {
  const damageWith = (levels: Levels, asides: readonly number[]) => {
    const run = witch()
    run.stats = statsOf(run.heir, levels)
    const foes = asides.map((aside) => calm(run, aside))
    tap(run)
    settle(run)
    return foes.map(lost)
  }

  it("make her lights stronger, and take them on to more foes", () => {
    const [plain] = damageWith({}, [6])
    expect(damageWith({ whetstone: 2 }, [6])[0]).toBeGreaterThan(plain)
    const hit = (level: number) =>
      damageWith({ secondHelpings: level }, [5, 7, 9]).filter((one) => one > 0)
    expect(hit(0)).toHaveLength(1)
    expect(hit(1)).toHaveLength(2)
    expect(hit(2)).toHaveLength(3)
  })

  it("make them hit harder each time, in the end", () => {
    const [first, second, third] = damageWith({ secondHelpings: 3 }, [5, 7, 9])
    expect(second).toBeGreaterThan(first)
    expect(third).toBeGreaterThan(second)
  })
})

it("is frail, and floats", () => {
  expect(stats.health).toBeLessThan(75)
  const run = witch()
  const { step } = run
  run.hero.y -= 8 * CELL
  run.hero.isGrounded = false
  playUntil(run, ({ hero }) => hero.isGrounded)
  const fallen = run.step - step
  const other = witch()
  other.hero.y -= 8 * CELL
  other.hero.isGrounded = false
  playUntil(other, ({ hero }) => hero.isGrounded, { jump: true })
  expect(other.step - step).toBeGreaterThan(fallen * 1.5)
  expect(foesOf(run)).toHaveLength(0)
})
