import { describe, expect, it } from "vitest"
import { castsIn, freshSpell } from "@/src/sim/conjure"
import { enterRoom } from "@/src/sim/doors"
import { spells } from "@/src/sim/spells"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "@/test/sim/play"
import { cast, EMPTY, foeOf, HALL, holding, thingsOf } from "./cast"

/** With a cabbage in the hand, and a bathtub in the pocket. */
const withTwo = (picture = EMPTY): Run => {
  const run = holding("springCabbage", picture)
  run.pocket = freshSpell("somebodysBathtub")
  return run
}
const casts = (held: Run["spell"]) => (held ? castsIn(held) : 0)

const strikeOnce = (run: Run) => {
  foeOf(run).x = run.hero.x + run.stats.reach / 2
  play(run, { attack: true }, 1)
  playUntil(run, ({ hero }) => hero.move === "free")
}

describe("two spells", () => {
  it("come to the hand by turns, so that one can meet the other", () => {
    const run = withTwo()
    cast(run)
    expect(run.spell?.name).toBe("somebodysBathtub")
    expect(run.pocket?.name).toBe("springCabbage")
    cast(run)
    expect(run.conjured.map(({ spell }) => spell)).toEqual([
      "springCabbage",
      "somebodysBathtub",
    ])
    expect(run.spell?.name).toBe("springCabbage")
  })

  it("are fought for one after the other", () => {
    const run = withTwo(HALL)
    for (const held of [run.spell, run.pocket]) if (held) held.effort = 0
    while (casts(run.spell) < 1) {
      expect(casts(run.pocket)).toBe(0)
      strikeOnce(run)
    }
    for (let i = 0; i < 3; i += 1) strikeOnce(run)
    expect(casts(run.spell)).toBe(1)
    expect(casts(run.pocket)).toBeGreaterThan(0)
  })

  it("don't wait for each other: the one that can be cast is", () => {
    const run = withTwo()
    if (run.spell) run.spell.effort = 0
    cast(run)
    expect(thingsOf(run, "falling")).toHaveLength(1)
    expect(run.spell?.name).toBe("springCabbage")
  })

  it("leave the hand free for what turns back a hurt", () => {
    const run = holding("springCabbage")
    run.pocket = freshSpell("takeItBack")
    const foe = foeOf(run)
    const home = foe.x
    foe.x = run.hero.x + 40
    playUntil(run, ({ hero }) => hero.health < run.stats.health)
    foe.x = home
    playUntil(run, ({ hero, freeze }) => hero.move === "free" && !freeze)
    const { health } = run.hero
    cast(run)
    expect(run.hero.health).toBeGreaterThan(health)
    expect(run.pocket).toMatchObject({ name: "takeItBack", cracks: 1 })
    expect(casts(run.spell)).toBe(1)
    cast(run)
    expect(thingsOf(run, "sprout")).toHaveLength(1)
  })

  it("go along into the next room", () => {
    const run = withTwo()
    if (run.pocket) run.pocket.cracks = 2
    const [{ to, by }] = run.castle.rooms[run.at].exits
    enterRoom(run, to, by)
    expect(run.pocket).toEqual({
      name: "somebodysBathtub",
      effort: spells.somebodysBathtub.cost,
    })
  })
})
