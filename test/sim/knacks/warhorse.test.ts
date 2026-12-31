import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { hurtHero } from "@/src/sim/hurt"
import { enterRoom } from "@/src/sim/doors"
import { heroes } from "@/src/sim/heroes"
import {
  isGalloping,
  MOST_SHOES,
  RUN_UP_STEPS,
  type WarhorseKnack,
} from "@/src/sim/heroes/knacks/warhorse"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "@/test/sim/play"

const HALL = (floor: string) => `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
${floor}
################################
`
const EMPTY = "#.@............................#"
const FAR = "#.@.............c..............#"
const NEAR = "#.@.c..........................#"
const GUARDED = "#.@.............g..............#"
const JARS = "#.@.............o..............#"
const RIGHT = { right: true }

const runWith = (floor: string) => {
  const run = runIn(HALL(floor), {
    heir: { name: "Wren", hero: "warhorse", quirk: "storyteller" },
    stats: heroes.warhorse.stats,
  })
  // They stand and wait, so that only the horse does anything.
  for (const foe of run.rooms[run.at].foes) foe.stunSteps = 10_000
  return run
}
const foeOf = (run: Run) => run.rooms[run.at].foes[0]
const knackOf = ({ hero }: Run) => hero.knack as WarhorseKnack
const gallops = (run: Run) => isGalloping(knackOf(run))
const whatsOf = (events: ReturnType<typeof play>) =>
  events.map((event) => (event.type === "knack" ? event.what : event.type))

describe("the gallop of the war horse", () => {
  it("builds up slowly: it gets faster with every stretch that it runs", () => {
    const run = runWith(EMPTY)
    play(run, RIGHT, 10)
    const walk = run.hero.vx
    play(run, RIGHT, RUN_UP_STEPS * 0.6)
    const trot = run.hero.vx
    playUntil(run, gallops, RIGHT)
    play(run, RIGHT, 5)
    expect(trot).toBeGreaterThan(walk)
    expect(run.hero.vx).toBeGreaterThan(trot)
    expect(run.hero.vx).toBeGreaterThan(walk * 1.7)
  })

  it("can't be stopped at once: it slides on", () => {
    const slide = (isFast: boolean) => {
      const run = runWith(EMPTY)
      if (isFast) playUntil(run, gallops, RIGHT)
      else play(run, RIGHT, 6)
      const { x } = run.hero
      const events = playUntil(run, ({ hero }) => hero.vx <= 0, { left: true })
      expect(whatsOf(events).includes("skid")).toBe(isFast)
      return run.hero.x - x
    }
    expect(slide(true)).toBeGreaterThan(3 * slide(false))
  })

  it("isn't broken off by a hit, which takes less than at a stand", () => {
    const lossOf = (isFast: boolean) => {
      const run = runWith(EMPTY)
      if (isFast) playUntil(run, gallops, RIGHT)
      const { health, vx } = run.hero
      hurtHero(run, 20, run.hero.x + 10)
      expect(gallops(run)).toBe(isFast)
      if (isFast) expect(run.hero.vx).toBe(vx)
      else expect(run.hero.move).toBe("hurt")
      return health - run.hero.health
    }
    expect(lossOf(true)).toBeGreaterThan(0)
    expect(lossOf(true)).toBeLessThan(lossOf(false) / 2)
  })

  it("can end with a last hit all the same", () => {
    const run = runWith(EMPTY)
    playUntil(run, gallops, RIGHT)
    run.hero.health = 1
    hurtHero(run, 50, run.hero.x + 10)
    expect(run.ending).toBe("fallen")
  })

  it("comes from running on, and is faster than its run", () => {
    const run = runWith(EMPTY)
    const events = playUntil(run, gallops, RIGHT)
    expect(whatsOf(events)).toContain("gallop")
    play(run, RIGHT, 20)
    expect(run.hero.vx).toBeGreaterThan(heroes.warhorse.stats.speed * 1.3)
  })

  it.each([
    ["stops", {}],
    ["turns round", { left: true }],
  ])("is over when it %s, and leaves its speed as it was", (_, keys) => {
    const run = runWith(EMPTY)
    playUntil(run, gallops, RIGHT)
    play(run, RIGHT, 10)
    play(run, keys, 20)
    expect(gallops(run)).toBe(false)
    play(run, {}, 40)
    expect(run.stats.speed).toBeCloseTo(heroes.warhorse.stats.speed)
  })

  it("ends at a wall, without being thrown back", () => {
    const run = runWith(EMPTY)
    playUntil(run, gallops, RIGHT)
    playUntil(run, (now) => !gallops(now), RIGHT)
    const { x } = run.hero
    play(run, RIGHT, 5)
    expect(run.hero.x).toBe(x)
    expect(run.hero.move).toBe("free")
  })

  it("goes on in a jump", () => {
    const run = runWith(EMPTY)
    playUntil(run, gallops, RIGHT)
    play(run, { ...RIGHT, jump: true }, 3)
    playUntil(run, ({ hero }) => hero.isGrounded, RIGHT)
    expect(gallops(run)).toBe(true)
  })

  it("rides a foe down once, and goes on unhurt through it", () => {
    const run = runWith(FAR)
    const foe = foeOf(run)
    foe.health = 1000
    const { x } = foe
    const { health } = run.hero
    const events = playUntil(run, ({ hero }) => hero.x > x + 240, RIGHT)
    expect(events.filter(({ type }) => type === "foeHit")).toHaveLength(1)
    expect(1000 - foe.health).toBeGreaterThan(run.stats.damage * 2)
    expect(run.hero.health).toBe(health)
    expect(gallops(run)).toBe(true)
  })

  it("breaks the jars in its way", () => {
    const run = runWith(JARS)
    playUntil(run, () => run.rooms[run.at].props.length === 0, RIGHT)
    expect(gallops(run)).toBe(true)
  })

  it("does nothing to a foe that is too near for a run-up", () => {
    const run = runWith(NEAR)
    const { health } = foeOf(run)
    const before = run.hero.health
    playUntil(run, ({ hero }) => hero.health < before, RIGHT)
    expect(foeOf(run).health).toBe(health)
  })

  it("is thrown back by a foe that guards itself", () => {
    const run = runWith(GUARDED)
    const foe = foeOf(run)
    const { health } = foe
    const events = playUntil(run, ({ hero }) => hero.vx < 0, RIGHT)
    expect(whatsOf(events)).toContain("clang")
    expect(gallops(run)).toBe(false)
    expect(foe.health).toBe(health)
  })

  it("puts all its weight into the swing that ends it", () => {
    const run = runWith(FAR)
    const foe = foeOf(run)
    foe.health = 1000
    const { reach, damage } = run.stats
    playUntil(run, ({ hero }) => foe.x - hero.x < reach + 120, RIGHT)
    play(run, { ...RIGHT, attack: true }, 1)
    playUntil(run, ({ hero }) => hero.move === "free", RIGHT)
    expect(1000 - foe.health).toBeGreaterThan(damage * 2)
    expect(gallops(run)).toBe(false)
  })
})

describe("the dash key", () => {
  it("wheels it round at full speed, even with the old way still held", () => {
    const run = runWith("#..............@...............#")
    playUntil(run, gallops, RIGHT)
    play(run, { ...RIGHT, dash: true }, 1)
    playUntil(run, gallops, RIGHT)
    play(run, RIGHT, 8)
    expect(run.hero.facing).toBe(-1)
    expect(run.hero.vx).toBeLessThan(-heroes.warhorse.stats.speed * 1.5)
    expect(knackOf(run).shoes).toBe(MOST_SHOES)
  })

  it("shies out of a blow as well", () => {
    const run = runWith("#..............@...............#")
    play(run, { attack: true }, 3)
    play(run, { attack: true, dash: true }, 1)
    expect(knackOf(run).phase).toBe("shy")
  })

  it("is made safe, and hits, by what makes a dash do that", () => {
    const run = runWith("#..............@...............#")
    Object.assign(run.stats, { dashIsSafe: true, dashDamage: 1 })
    playUntil(run, gallops, RIGHT)
    play(run, { ...RIGHT, dash: true }, 1)
    const { health } = run.hero
    hurtHero(run, 10, run.hero.x + 10)
    expect(run.hero.health).toBe(health)
    expect(knackOf(run).phase).toBe("wheel")
  })

  it("only makes it shy back from a stand, which isn't far", () => {
    const run = runWith("#..............@...............#")
    const { x } = run.hero
    run.hero.facing = 1
    play(run, { dash: true }, 1)
    expect(knackOf(run).phase).toBe("shy")
    playUntil(run, ({ hero }) => hero.move === "free" && hero.isGrounded)
    expect(run.hero.facing).toBe(1)
    expect(run.hero.x).toBeLessThan(x - run.hero.width)
    expect(gallops(run)).toBe(false)
  })
})

describe("the hooves, which it has at a stand", () => {
  const MIDDLE = "#..............@.c.............#"
  const kick = (run: Run, keys = {}) => {
    const events = play(run, { ...keys, attack: true }, 1)
    events.push(...playUntil(run, ({ hero }) => hero.move !== "swing", keys))
    return events
  }

  it("kick who is before it far away", () => {
    const run = runWith(MIDDLE)
    const foe = foeOf(run)
    foe.health = 1000
    const { x } = foe
    kick(run)
    play(run, {}, 30)
    expect(foe.health).toBeLessThan(1000)
    expect(foe.x).toBeGreaterThan(x + 3 * CELL)
  })

  it("throw the horse off the other way by that, nearly at a gallop", () => {
    const run = runWith(MIDDLE)
    foeOf(run).health = 1000
    const { x } = run.hero
    kick(run)
    expect(run.hero.facing).toBe(-1)
    playUntil(run, gallops, { left: true }, RUN_UP_STEPS / 2)
    expect(run.hero.x).toBeLessThan(x - 2 * CELL)
  })

  it("don't when they hit nobody", () => {
    const run = runWith("#..............@...............#")
    const { x } = run.hero
    kick(run)
    play(run, {}, 20)
    expect(run.hero.facing).toBe(1)
    expect(Math.abs(run.hero.x - x)).toBeLessThan(CELL)
  })

  it("don't reach as far as the lance, which is for a gallop", () => {
    const run = runWith(MIDDLE)
    const foe = foeOf(run)
    foe.x = run.hero.x + run.stats.reach + foe.width / 2 - 5
    const { health } = foe
    kick(run)
    expect(foe.health).toBe(health)
  })

  it("come down on both sides of it out of the air", () => {
    const run = runWith("#.............c@.c.............#")
    const all = run.rooms[run.at].foes
    const { x } = run.hero
    all[0].x = x - 100
    all[1].x = x + 100
    for (const foe of all) foe.health = 1000
    run.hero.y -= 3 * CELL
    run.hero.isGrounded = false
    play(run, { down: true, attack: true }, 1)
    playUntil(run, ({ hero }) => hero.isGrounded)
    for (const foe of all) expect(foe.health).toBeLessThan(1000)
  })

  it("aren't thrown off course by a blow that comes meanwhile", () => {
    const run = runWith(MIDDLE)
    play(run, { attack: true }, 3)
    const { health } = run.hero
    hurtHero(run, 10, run.hero.x + 10)
    expect(run.hero.move).toBe("swing")
    expect(run.hero.health).toBeLessThan(health)
  })
})

describe("the horseshoes", () => {
  it("take the horse from standing into a gallop", () => {
    const run = runWith(EMPTY)
    play(run, { spell: true }, 1)
    const { x } = run.hero
    playUntil(run, gallops)
    expect(run.hero.x - x).toBeLessThan(run.hero.width)
    play(run, {}, 10)
    expect(run.hero.x).toBeGreaterThan(x + 100)
    expect(knackOf(run).shoes).toBe(MOST_SHOES - 1)
  })

  it("take it to full tilt at once, if it gallops already", () => {
    const run = runWith("#.@................g...........#")
    foeOf(run).health = 1000
    foeOf(run).facing = -1
    playUntil(run, gallops, RIGHT)
    const { speed } = run.stats
    play(run, { ...RIGHT, spell: true }, 2)
    expect(run.stats.speed).toBeGreaterThan(speed)
    const events = playUntil(run, () => foeOf(run).health < 1000, RIGHT)
    expect(whatsOf(events)).not.toContain("clang")
  })

  it("are gone when they are gone, until the lance hits again", () => {
    const run = runWith(FAR)
    foeOf(run).health = 1000
    knackOf(run).shoes = 0
    play(run, { spell: true }, 1)
    play(run, {}, 30)
    expect(gallops(run)).toBe(false)
    playUntil(run, () => foeOf(run).health < 1000, RIGHT)
    expect(knackOf(run).shoes).toBe(1)
  })

  it("make it faster with each foe, until no guard stops it", () => {
    const run = runWith("#.@.............ccg............#")
    const [first, second, goat] = run.rooms[run.at].foes
    first.health = second.health = goat.health = 1000
    goat.facing = -1
    playUntil(run, () => first.health < 1000, RIGHT)
    const slower = run.stats.speed
    playUntil(run, () => second.health < 1000, RIGHT)
    expect(run.stats.speed).toBeGreaterThan(slower)
    const events = playUntil(run, () => goat.health < 1000, RIGHT)
    expect(whatsOf(events)).not.toContain("clang")
  })

  it("are at least one in every new room", () => {
    const run = runWith(EMPTY)
    knackOf(run).shoes = 0
    enterRoom(run, run.castle.boss, 0)
    expect(knackOf(run).shoes).toBe(1)
  })
})

describe("the key at full tilt, where no shoe makes it faster", () => {
  const atFullTilt = (floor = EMPTY) => {
    const run = runWith(floor)
    playUntil(run, gallops, RIGHT)
    play(run, { ...RIGHT, spell: true }, 2)
    play(run, RIGHT, 2)
    return run
  }
  const stamp = (run: Run) => {
    const events = play(run, { ...RIGHT, spell: true }, 2)
    events.push(...playUntil(run, ({ hero }) => hero.move === "free", {}))
    return events
  }

  it("stops it on the spot, which nothing else does", () => {
    const run = atFullTilt()
    const { shoes } = knackOf(run)
    const { x } = run.hero
    expect(whatsOf(stamp(run))).toContain("stamp")
    expect(run.hero.x - x).toBeLessThan(CELL)
    expect(gallops(run)).toBe(false)
    expect(knackOf(run).shoes).toBe(shoes)
  })

  it("throws up all who are near, on both sides", () => {
    const run = atFullTilt("#.@...........................c#")
    const [foe] = run.rooms[run.at].foes
    foe.health = 1000
    foe.x = run.hero.x - 100
    knackOf(run).ridden = [foe.id]
    play(run, { spell: true }, 1)
    playUntil(run, () => foe.health < 1000)
    expect(foe.vy).toBeLessThan(0)
  })
})

describe("a weapon that is taken at a gallop", () => {
  it("doesn't change how fast the horse is afterwards", () => {
    const run = runWith(EMPTY)
    const { speed } = run.stats
    playUntil(run, gallops, RIGHT)
    const { x, y } = run.hero
    run.rooms[run.at].stands.push({ x, y, weapon: "ladle" })
    play(run, { ...RIGHT, up: true }, 1)
    expect(run.weapon).toBe("ladle")
    play(run, {}, 60)
    expect(run.stats.speed).toBeCloseTo(speed)
  })
})

describe("a feather that is won at a gallop", () => {
  it("makes the horse no faster than it makes anybody", () => {
    const run = runWith(EMPTY)
    const { speed } = run.stats
    playUntil(run, gallops, RIGHT)
    // As the Late Post does with each foe that falls.
    run.stats.speed *= 1.1
    play(run, {}, 60)
    expect(run.stats.speed).toBeCloseTo(speed * 1.1)
  })
})

describe("what the horse makes of getting out of the way", () => {
  it("strikes with its hooves whoever it leaps over, once in each leap", () => {
    const run = runWith(NEAR)
    const foe = foeOf(run)
    foe.health = 1000
    foe.x = run.hero.x + 2.5 * CELL
    const events = playUntil(
      run,
      ({ hero }) => hero.x > foe.x + CELL && hero.isGrounded,
      { right: true, jump: true },
    )
    const hits = events.filter(({ type }) => type === "foeHit")
    expect(whatsOf(events)).toContain("trample")
    expect(hits).toHaveLength(1)
    expect(run.hero.health).toBe(heroes.warhorse.stats.health)
  })

  it("strikes nobody by jumping beside them", () => {
    const run = runWith(NEAR)
    foeOf(run).x = run.hero.x + 4 * CELL
    const events = play(run, { jump: true }, 60)
    expect(whatsOf(events)).not.toContain("trample")
  })

  /** A wave comes along the floor, and the horse does this about it. */
  const waveAt = (
    keys: Parameters<typeof play>[1],
    { back = 0, shoes = 0 } = {},
  ) => {
    const run = runWith(EMPTY)
    knackOf(run).shoes = shoes
    launch(run, {
      look: "groan",
      size: 50,
      damage: 5,
      gravity: 0,
      x: run.hero.x + 330,
      y: run.hero.y - back,
      vx: -10,
      vy: 0,
    })
    play(run, {}, 16)
    return { run, events: play(run, keys, 60) }
  }

  it("gets a horseshoe out of a near miss", () => {
    const { run, events } = waveAt({ jump: true })
    expect(whatsOf(events)).toContain("nearMiss")
    expect(knackOf(run).shoes).toBe(1)
  })

  it("gallops off at once after one, if all its shoes are on already", () => {
    const galloped = (shoes: number) =>
      whatsOf(waveAt({ ...RIGHT, jump: true }, { shoes }).events)
    expect(galloped(MOST_SHOES)).toContain("gallop")
    expect(galloped(0)).toContain("nearMiss")
    const at = (shoes: number) => galloped(shoes).indexOf("gallop")
    expect(at(0) < 0 || at(0) > at(MOST_SHOES)).toBe(true)
  })

  it("gets none for a hit, nor for what it only stood by", () => {
    expect(knackOf(waveAt({}).run).shoes).toBe(0)
    const still = waveAt({}, { back: 200 })
    expect(still.run.hero.health).toBe(heroes.warhorse.stats.health)
    expect(knackOf(still.run).shoes).toBe(0)
  })
})
