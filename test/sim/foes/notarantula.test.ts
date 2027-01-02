import { describe, expect, it } from "vitest"
import { boxOf, isClear } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { harmsIn, LEFT } from "@/src/sim/foes/notarantulaThings"
import {
  type Clause,
  notaryIn,
  setWill,
  SLOTS,
  type Thing,
  type ThingName,
  willOf,
} from "@/src/sim/foes/notarantulaWill"
import { isOpen } from "@/src/sim/foes/opening"
import { ceilingAbove } from "@/src/sim/grid"
import { heroes, type HeroName } from "@/src/sim/heroes"
import { hurtFoe } from "@/src/sim/hurt"
import type { Input } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"
import { atBoss, play, playUntil } from "../play"

const her = (run: Run): Foe => {
  const foe = notaryIn(run)
  if (!foe) throw new Error("She isn't there")
  return foe
}
const NAMES = Object.keys(heroes) as HeroName[]
const DEADLY = ["bath", "carpet", "silver", "cat"] as const

const meet = (hero: HeroName = "bellguard", seed = 1): Run =>
  atBoss("lastWill", {
    seed,
    heir: { name: "Oda", hero, quirk: "storyteller" },
    stats: heroes[hero].stats,
  })
/** She has just hung this up, and nothing else. */
const withPage = (
  things: readonly ThingName[],
  {
    hero,
    at = 200,
    isTied = false,
  }: Readonly<{ hero?: HeroName; at?: number; isTied?: boolean }> = {},
): Run => {
  const run = meet(hero)
  playUntil(run, () => her(run).attack === "write")
  const foe = her(run)
  const page = things.map((thing, slot): Clause => ({
    thing,
    slot,
    heir: thing === "tea" ? "lord" : "hero",
    state: "waits",
    isTied: isTied && slot === 1,
  }))
  setWill(foe, { page, age: 0, toX: foe.x })
  place(run, at)
  return run
}
const place = (run: Run, x: number, facing: 1 | -1 = 1) =>
  Object.assign(run.hero, { x, y: her(run).homeY, vx: 0, vy: 0, facing })
const stateOf = (run: Run, slot: number) =>
  willOf(her(run)).page.find((one) => one.slot === slot)
const thingOf = (run: Run, name: ThingName): Thing | undefined =>
  willOf(her(run)).things.find((one) => one.name === name)
/** The hero stands before a page, jumps at it and strikes, as a hand on the keys does. */
const strikeAt = (run: Run, slot: number, keys: Partial<Input> = {}) => {
  place(run, SLOTS[slot] - 70)
  return [
    ...play(run, { jump: true, ...keys }, 7),
    ...play(run, { jump: true, attack: true, ...keys }, 2),
    ...play(run, { jump: true, ...keys }, 14),
  ]
}
const told = (events: ReturnType<typeof play>) =>
  events.flatMap((one) => (one.type === "antic" ? [one.what] : []))

describe("the Notarantula", () => {
  it("begins once somebody comes up to her, and hangs up a single page", () => {
    const run = meet()
    playUntil(run, () => her(run).attack === "write")
    expect(willOf(her(run)).page).toHaveLength(1)
  })

  it.each(DEADLY)("leaves the %s to the hero, where it hurts", (name) => {
    const run = withPage([name], { at: 300 })
    const before = run.hero.health
    play(run, {}, 240, () => run.hero.health < before)
    expect(run.hero.health).toBeLessThan(before)
  })

  it.each(DEADLY)("shows where the %s will come before it hurts", (name) => {
    const run = withPage([name])
    playUntil(run, () => her(run).mood === "windup")
    expect(thingOf(run, name)?.phase).toBe("warns")
    play(run, {}, 600, () => thingOf(run, name)?.phase !== "warns")
    expect(run.hero.health).toBe(run.stats.health)
  })

  it.each(DEADLY)("gets the %s herself once its page is turned", (name) => {
    const run = withPage([name])
    const events = strikeAt(run, 0)
    expect(told(events)).toContain("turns")
    place(run, 200)
    const { health } = her(run)
    const { health: mine } = run.hero
    events.push(...playUntil(run, () => her(run).attack === "touched"))
    expect(told(events)).toContain(`gets ${name}`)
    expect(health - her(run).health).toBeGreaterThanOrEqual(LEFT[name].costs)
    expect(run.hero.health).toBe(mine)
  })

  it("holds on to a cat for longer than to anything else", () => {
    const holds = ({ holds: steps }: (typeof LEFT)[ThingName]) => steps
    const others = Object.entries(LEFT).filter(([name]) => name !== "cat")
    expect(holds(LEFT.cat)).toBeGreaterThan(
      Math.max(...others.map(([, one]) => holds(one))),
    )
  })

  it("lets one page be turned, and the wax of the others dries", () => {
    const run = withPage(["bath", "carpet"])
    strikeAt(run, 0)
    const events = strikeAt(run, 1)
    expect(stateOf(run, 1)?.heir).toBe("hero")
    expect(told(events)).toContain("dry")
  })

  it("can still be corrected while she reads it out", () => {
    const run = withPage(["bath"])
    playUntil(run, () => her(run).mood === "windup")
    strikeAt(run, 0)
    expect(thingOf(run, "bath")?.heir).toBe("lord")
  })

  it("gives up her tea to whoever turns that page", () => {
    const run = withPage(["tea"])
    strikeAt(run, 0)
    const events = playUntil(run, () => stateOf(run, 0)?.state === "done")
    expect(told(events)).toContain("serves")
    expect(willOf(her(run)).isBrisk).toBe(false)
  })

  it("pours it under the ceiling for whoever is right below that", () => {
    const run = withPage(["tea"])
    strikeAt(run, 0)
    const { hero, rooms, at } = run
    const { grid } = rooms[at]
    const roof = ceilingAbove(grid, hero.x, hero.y - hero.height)
    playUntil(run, () => {
      Object.assign(hero, { y: roof + hero.height + 1, vy: 0 })
      return rooms[at].loot.some(({ look }) => look === "cake")
    })
    const cake = rooms[at].loot.find(({ look }) => look === "cake")!
    expect(isClear(cake, grid)).toBe(true)
  })

  it("reads faster once she has had it", () => {
    const run = withPage(["tea"])
    playUntil(run, () => willOf(her(run)).isBrisk)
    expect(stateOf(run, 0)?.heir).toBe("lord")
  })

  it("gets a bath back that is struck as it lies there", () => {
    const run = withPage(["bath"])
    playUntil(run, () => thingOf(run, "bath")?.phase === "lies")
    const { x } = thingOf(run, "bath")!
    play(run, {}, 12)
    place(run, x - 130)
    const { health } = her(run)
    const events = play(run, { attack: true }, 60)
    expect(told(events)).toEqual(expect.arrayContaining(["returned", "bumped"]))
    expect(her(run).health).toBeLessThan(health)
  })

  it("reads two pages as one if they are tied together", () => {
    const run = withPage(["bath", "carpet"], { isTied: true })
    playUntil(run, () => her(run).mood === "windup")
    expect(willOf(her(run)).things.map(({ name }) => name)).toEqual([
      "bath",
      "carpet",
    ])
  })

  it.each(NAMES)("has pages that the %s can turn", (hero) => {
    const run = withPage(["bath"], { hero })
    // One has bees who need a moment to get there.
    strikeAt(run, 0)
    play(run, {}, 90, () => willOf(her(run)).isSpent)
    expect(willOf(her(run)).isSpent).toBe(true)
  })

  it("hurts nobody who only stands beside her", () => {
    const run = withPage(["tea"])
    place(run, her(run).x)
    play(run, {}, 30)
    expect(harmsIn(her(run))).toEqual([])
    expect(boxOf(run.hero).bottom).toBe(her(run).homeY)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("feels a blow most when she holds what she was left", () => {
    const run = withPage(["cat"])
    const lost = () => {
      const { health } = her(run)
      hurtFoe(run, her(run), 20, 1, { kind: "swing" })
      return health - her(run).health
    }
    const busy = lost()
    strikeAt(run, 0)
    playUntil(run, () => isOpen(her(run), run))
    expect(lost()).toBeGreaterThan(1.5 * busy)
  })
})
