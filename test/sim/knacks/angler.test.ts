import { describe, expect, it } from "vitest"
import { play, playUntil, runIn } from "@/test/sim/play"
import type { FoeName } from "@/src/sim/foes"
import { foes } from "@/src/sim/foes"
import type { Foe } from "@/src/sim/foes/foe"
import { heroes } from "@/src/sim/heroes"
import {
  type AnglerKnack,
  CARRY_STEPS,
  REST_STEPS,
} from "@/src/sim/heroes/knacks/angler"
import { hurtHero } from "@/src/sim/hurt"
import { createFoe, kindOf } from "@/src/sim/stepFoes"
import type { Run } from "@/src/sim/state"

const HALL = (floor: string) => `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
${floor}
################################
`
const MIDDLE = "#.............@................#"

const start = (floor = MIDDLE) => {
  const run = runIn(HALL(floor), {
    heir: { name: "Wren", hero: "angler", quirk: "storyteller" },
    stats: heroes.angler.stats,
  })
  return run
}
let number = 50
/** A foe that waits so far ahead of the angler, and does nothing. */
const add = (run: Run, kind: FoeName, ahead: number, up = 0): Foe => {
  const foe = createFoe(
    kind,
    (number += 1),
    run.hero.x + ahead,
    run.hero.y - up,
  )
  // It has come down already, if it is one that falls in.
  foe.y = run.hero.y - up
  foe.safeSteps = 0
  foe.stunSteps = 10_000
  foe.health = Math.max(1000, foe.health)
  run.rooms[run.at].foes.push(foe)
  return foe
}
const knackOf = ({ hero }: Run) => hero.knack as AnglerKnack
const isCarrying = (run: Run) => knackOf(run).phase === "carry"
const isTossing = (run: Run) => knackOf(run).tosses.length > 0
const whatsOf = (events: ReturnType<typeof play>) =>
  events.map((event) => (event.type === "knack" ? event.what : event.type))
const cast = (run: Run, keys = {}) => play(run, { ...keys, spell: true }, 1)

/** Has the angler catch this foe, and wait until it sits on the boat. */
const land = (run: Run) => {
  cast(run)
  playUntil(run, isCarrying)
  play(run, {}, 25)
}

describe("the hook of the moat angler", () => {
  it("fetches a foe from farther away than any blow, onto the boat", () => {
    const run = start()
    const foe = add(run, "candleback", heroes.grandmother.stats.reach + 100)
    const { health } = run.hero
    land(run)
    expect(foe.y).toBeLessThan(run.hero.y - run.hero.height * 0.8)
    expect(Math.abs(foe.x - run.hero.x)).toBeLessThan(run.hero.width)
    expect(run.hero.health).toBe(health)
  })

  it("comes back with nothing if there is nobody, and rests", () => {
    const run = start()
    cast(run)
    playUntil(run, ({ hero }) => hero.move === "free")
    expect(knackOf(run).phase).toBe("calm")
    expect(knackOf(run).rest).toBeGreaterThan(0)
    cast(run)
    expect(run.hero.move).toBe("free")
  })

  it("doesn't go through walls", () => {
    const run = start(
      "#................##............#\n#.............@..##............#",
    )
    const foe = add(run, "candleback", 330)
    cast(run)
    playUntil(run, ({ hero }) => hero.move === "free")
    expect(isCarrying(run)).toBe(false)
    expect(foe.health).toBe(1000)
  })

  it("goes up at a slant while up is held", () => {
    const run = start()
    const foe = add(run, "biter", 220, 260)
    cast(run, { up: true })
    playUntil(run, isCarrying)
    expect(knackOf(run).caught).toBe(foe.id)
  })

  it("is ready sooner for each blow that lands", () => {
    const run = start()
    add(run, "candleback", 120)
    knackOf(run).rest = REST_STEPS
    play(run, { attack: true }, 1)
    play(run, {}, 14)
    const after = REST_STEPS - 15
    expect(knackOf(run).rest).toBeLessThan(after)
  })
})

describe("a foe on the boat", () => {
  it.each(["attack", "spell"] as const)("is thrown by %s", (key) => {
    const run = start()
    const foe = add(run, "candleback", 200)
    land(run)
    const { x } = run.hero
    const events = play(run, { [key]: true }, 1)
    events.push(...playUntil(run, isTossing))
    events.push(...playUntil(run, (now) => !isTossing(now)))
    expect(whatsOf(events)).toEqual(expect.arrayContaining(["throw", "crash"]))
    expect(foe.x).toBeGreaterThan(x + 200)
    expect(run.hero.swings).toBe(0)
  })

  it("hurts all that it is thrown at, and itself", () => {
    const run = start()
    const foe = add(run, "candleback", 200)
    land(run)
    const others = [250, 340, 420].map((ahead) => add(run, "candleback", ahead))
    const { health } = foe
    play(run, { attack: true }, 1)
    playUntil(run, isTossing)
    playUntil(run, (now) => !isTossing(now))
    expect(foe.health).toBeLessThan(health)
    expect(others.filter((one) => one.health < 1000).length).toBeGreaterThan(1)
  })

  it("leaves all that it hit dazed for a moment", () => {
    const run = start()
    const foe = add(run, "candleback", 200)
    land(run)
    const other = add(run, "candleback", 420)
    foe.stunSteps = 0
    other.stunSteps = 0
    run.hero.safeSteps = 10_000
    play(run, { attack: true }, 1)
    playUntil(run, isTossing)
    playUntil(run, (now) => !isTossing(now))
    play(run, {}, 35)
    expect(foe.stunSteps).toBeGreaterThan(0)
    expect(other.stunSteps).toBeGreaterThan(0)
  })

  it("is slammed down close by while down is held", () => {
    const run = start()
    const foe = add(run, "candleback", 200)
    land(run)
    play(run, { attack: true, down: true }, 1)
    playUntil(run, isTossing)
    playUntil(run, (now) => !isTossing(now))
    expect(Math.abs(foe.x - run.hero.x)).toBeLessThan(250)
    const { health } = run.hero
    play(run, {}, 40)
    expect(run.hero.health).toBe(health)
  })

  it("wriggles free in the end, and the hook rests for longer", () => {
    const run = start()
    add(run, "candleback", 200)
    cast(run)
    playUntil(run, isCarrying)
    const events = play(run, {}, CARRY_STEPS + 20)
    expect(whatsOf(events)).toContain("slip")
    expect(isCarrying(run)).toBe(false)
    expect(knackOf(run).rest).toBeGreaterThan(REST_STEPS)
  })

  it("falls off when the angler is hurt", () => {
    const run = start()
    add(run, "candleback", 200)
    land(run)
    hurtHero(run, 5, 0)
    expect(isCarrying(run)).toBe(false)
  })

  it("never lands on an angler in a corner", () => {
    const run = start("#..........................@...#")
    add(run, "candleback", 100)
    land(run)
    const { health } = run.hero
    play(run, { right: true }, 60)
    play(run, { attack: true }, 1)
    playUntil(run, isTossing)
    playUntil(run, (now) => !isTossing(now))
    play(run, {}, 5)
    expect(run.hero.health).toBe(health)
  })
})

describe("a foe that is too much for the hook", () => {
  it("takes the angler over it instead, unhurt", () => {
    const run = start()
    const foe = add(run, "tollcrab", 300)
    const { x, width } = foe
    const { health } = run.hero
    const events = cast(run)
    events.push(...playUntil(run, ({ hero }) => !hero.isGrounded))
    events.push(...playUntil(run, ({ hero }) => hero.isGrounded))
    expect(whatsOf(events)).toContain("vault")
    expect(run.hero.x).toBeGreaterThan(x + width / 2)
    expect(run.hero.health).toBe(health)
  })

  it("takes the angler behind one that guards its front", () => {
    const run = start()
    const foe = add(run, "buttress", 250)
    foe.facing = -1
    cast(run)
    playUntil(run, ({ hero }) => !hero.isGrounded)
    playUntil(run, ({ hero }) => hero.isGrounded)
    expect(foe.health).toBe(1000)
    expect(run.hero.x).toBeGreaterThan(foe.x)
  })

  it("can be plunged at from up there", () => {
    const run = start()
    const foe = add(run, "tollcrab", 300)
    cast(run)
    playUntil(run, ({ hero }) => !hero.isGrounded)
    playUntil(run, ({ hero }) => hero.x > foe.x - 80)
    const events = play(run, { down: true, attack: true }, 1)
    events.push(...play(run, { down: true }, 40))
    expect(whatsOf(events)).toContain("bounce")
  })
})

describe("every kind of foe", () => {
  const kinds = Object.keys(foes) as FoeName[]
  it.each(kinds)("is no trouble for the hook: a %s", (kind) => {
    const run = start()
    const up = kindOf(kind).flies ? 40 : 0
    const foe = add(run, kind, 260, up)
    foe.stunSteps = 0
    run.hero.safeSteps = 10_000
    // Some can't be touched until they have made their entrance.
    play(run, {}, 1)
    playUntil(run, () => foe.safeSteps === 0)
    foe.x = run.hero.x + 260
    cast(run)
    const events = playUntil(run, (now) =>
      ["carry", "vault"].includes(knackOf(now).phase),
    )
    play(run, {}, 20)
    play(run, { attack: true }, 1)
    events.push(...play(run, {}, 200))
    expect(knackOf(run).phase).toBe("calm")
    expect(knackOf(run).tosses).toEqual([])
    expect(foe.y).toBeLessThanOrEqual(run.hero.y + 1)
    expect(Number.isFinite(foe.x)).toBe(true)
  })
})
