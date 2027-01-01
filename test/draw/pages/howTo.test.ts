import { describe, expect, it } from "vitest"
import { ownWaysOf, setsAtWork } from "@/src/draw/pages/howTo"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { sets } from "@/src/sim/gear"
import { weapons } from "@/src/sim/weapons"
import { newRun } from "../../sim/play"

const runOf = (hero: HeroName) => {
  const run = newRun()
  run.ringer = { ...run.ringer, hero }
  run.stats = { ...run.stats, ...heroes[hero].stats }
  return run
}

describe("how to play a hero", () => {
  it.each(Object.keys(heroes) as HeroName[])(
    "is told for the %s in the words of its own file, and in full",
    (hero) => {
      const { attack, dash, knack } = heroes[hero]
      const told = ownWaysOf(runOf(hero)).map(({ how }) => how)
      expect(told).toEqual([attack, dash, knack])
      expect(told.every(Boolean)).toBe(true)
    },
  )

  it("is told by a weapon that was found, as that is swung otherwise", () => {
    const run = runOf("miller")
    run.weapon = "ladle"
    const { name, blurb } = weapons.ladle
    expect(ownWaysOf(run)[0]).toMatchObject({ name, how: blurb })
  })
})

describe("what the sets do", () => {
  it("is told once enough of one is worn", () => {
    const run = newRun()
    const tier = 0
    run.gear.worn = { hand: { piece: "stampGlove", tier } }
    expect(setsAtWork(run)).toEqual([])
    run.gear.worn = {
      ...run.gear.worn,
      feet: { piece: "puddleSkippers", tier },
    }
    expect(setsAtWork(run)).toEqual([
      { set: "latePost", name: sets.latePost.name, does: sets.latePost.two },
    ])
  })
})
