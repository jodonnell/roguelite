import { describe, expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import { heroes } from "@/src/sim/heroes"
import {
  isGalloping,
  MOST_SHOES,
  RUN_UP_STEPS,
  type WarhorseKnack,
} from "@/src/sim/heroes/knacks/warhorse"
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
    expect(run.stats.speed).toBeCloseTo(heroes.warhorse.stats.speed)
  })

  it("ends at a wall, which makes it stumble", () => {
    const run = runWith(EMPTY)
    playUntil(run, gallops, RIGHT)
    const events = playUntil(run, (now) => !gallops(now), RIGHT)
    expect(whatsOf(events)).toContain("stumble")
    const { x } = run.hero
    play(run, RIGHT, 5)
    expect(run.hero.x).toBeLessThan(x)
  })

  it("goes on in a jump", () => {
    const run = runWith(EMPTY)
    playUntil(run, gallops, RIGHT)
    play(run, { ...RIGHT, jump: true }, 3)
    playUntil(run, ({ hero }) => hero.isGrounded, RIGHT)
    expect(gallops(run)).toBe(true)
  })

  it("comes at once out of a dash", () => {
    const run = runWith(EMPTY)
    run.stats.dashes = 1
    run.hero.dashes = 1
    play(run, { ...RIGHT, dash: true }, 1)
    const from = run.step
    playUntil(run, gallops, RIGHT)
    expect(run.step - from).toBeLessThan(RUN_UP_STEPS / 2)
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

  it("wheel it round at full speed, even with the old way still held", () => {
    const run = runWith("#..............@...............#")
    playUntil(run, gallops, RIGHT)
    play(run, { ...RIGHT, spell: true }, 1)
    playUntil(run, gallops, RIGHT)
    play(run, RIGHT, 8)
    expect(run.hero.facing).toBe(-1)
    expect(run.hero.vx).toBeLessThan(-heroes.warhorse.stats.speed * 1.2)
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
    enterRoom(run, run.castle.boss, "left")
    expect(knackOf(run).shoes).toBe(1)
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
