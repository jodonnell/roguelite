import { describe, expect, it } from "vitest"
import { boxOf } from "@/src/sim/body"
import { champions } from "@/src/sim/champions"
import { TRICK } from "@/src/sim/champions/champion"
import { crown, prizeOf } from "@/src/sim/champions/crown"
import type { FoeName } from "@/src/sim/foes"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { createFoe, kindOf, sendHome } from "@/src/sim/stepFoes"
import { besieged } from "../folk/meet"
import { play, playUntil } from "../play"
import { isAt, meet, untilTrick } from "./arena"

const names = Object.keys(champions) as FoeName[]

describe.each(names)("the champion of the kind %s", (name) => {
  it("is larger than others, and takes more", () => {
    const plain = createFoe(name, 1, 0, 0)
    const champion = crown(createFoe(name, 1, 0, 0))
    expect(champion.width).toBeGreaterThan(plain.width)
    expect(champion.height).toBeGreaterThan(plain.height)
    expect(champion.health).toBeGreaterThan(plain.health)
  })

  it("does its trick, and what its kind does as well", () => {
    const { run, foe } = meet(name)
    // A bell rings for others only if there are any.
    const other = createFoe("buttress", 51, 4 * CELL, foe.y)
    run.rooms[run.at].foes.push(other)
    run.hero.safeSteps = 1e6
    const seen = new Set<string>()
    for (let i = 0; i < 3000; i += 1) {
      play(run, {}, 1)
      if (foe.mood === "strike") seen.add(foe.attack)
    }
    const { trick } = champions[name] ?? {}
    // The moon only swings: with a crown it does so and sheds stars.
    const isItsOwn = (!!trick && "acts" in trick) || name === "moonbob"
    // A tape does what it does in two parts.
    seen.delete("reel")
    expect([...seen].sort()).toEqual(isItsOwn ? [TRICK] : ["", TRICK])
  })

  it("warns for long enough before each part of its trick", () => {
    const { run, foe } = meet(name)
    untilTrick(run, foe)
    run.hero.safeSteps = 1e6
    let warned = 0
    let parts = 0
    while (foe.mood !== "rest") {
      if (foe.mood === "windup") warned += 1
      play(run, {}, 1)
      if (foe.mood === "strike" && warned > 0) {
        expect(warned).toBeGreaterThan(STEPS_PER_SECOND / 3)
        warned = 0
        parts += 1
      }
    }
    expect(parts).toBeGreaterThan(0)
  })

  it("isn't put off its trick by a blow, but is hurt by it", () => {
    const { run, foe } = meet(name)
    untilTrick(run, foe)
    // Past the moment in which some of them can't be touched.
    playUntil(run, () => foe.moodSteps > 32 && foe.safeSteps === 0)
    if (kindOf(name).guards?.(foe, run, 1)) return
    const { health, vx } = foe
    hurtFoe(run, foe, 5, 1)
    expect(foe.health).toBe(health - 5)
    expect(foe.vx).toBe(vx)
    playUntil(run, isAt(foe, "strike"))
  })

  it("goes home as a champion", () => {
    const [foe] = sendHome([crown(createFoe(name, 1, 300, 300))])
    expect(foe.reign).not.toBeNull()
    expect(boxOf(foe)).toEqual(boxOf(crown(createFoe(name, 1, 300, 300))))
  })

  it("leaves much more than others of its kind", () => {
    const { run, foe } = meet(name)
    foe.mood = "rest"
    hurtFoe(run, foe, 1000, 1)
    const { loot } = run.rooms[run.at]
    const gold = loot
      .filter(({ look }) => look === "coin")
      .reduce((sum, { value }) => sum + value, 0)
    expect(gold).toBeGreaterThan(kindOf(name).gold * 3)
    expect(gold).toBeGreaterThanOrEqual(prizeOf(run, foe).gold)
    expect(run.events.map(({ type }) => type)).toContain("crownFell")
  })
})

describe("the cake of a champion", () => {
  /** How many of forty leave one, in a room with gates or without. */
  const cakes = (hasGates: boolean) =>
    Array.from({ length: 40 }, (_, id) => {
      const { run, foe } = meet("candleback")
      crown(Object.assign(foe, { id }))
      const room = run.rooms[run.at]
      const gates = [{ left: 0, right: CELL, top: 0, bottom: CELL }]
      if (hasGates) room.siege = { ...besieged(room), gates }
      const { hasCake } = prizeOf(run, foe)
      foe.mood = "rest"
      hurtFoe(run, foe, 1000, 1)
      const isThere = room.loot.some(({ look }) => look === "cake")
      // It was told beforehand.
      expect(isThere).toBe(hasCake)
      return isThere
    }).filter(Boolean).length

  it("is there now and then, or one would never run out of health", () => {
    expect(cakes(false)).toBeGreaterThan(8)
    expect(cakes(false)).toBeLessThan(32)
  })

  it("is left to the hoard, where there will be one", () => {
    expect(cakes(true)).toBe(0)
  })
})

describe("a champion that is hit again and again", () => {
  it("still gets to attack", () => {
    const { run, foe } = meet("candleback", { aside: 3 })
    if (!foe.reign) return
    run.hero.safeSteps = 1e6
    for (let i = 0; i < 300 && foe.mood !== "strike"; i += 1) {
      if (i % 20 === 0) hurtFoe(run, foe, 0, 1)
      play(run, {}, 1)
    }
    expect(foe.mood).toBe("strike")
  })
})
