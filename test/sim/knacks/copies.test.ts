import { statsOf } from "@/src/sim/heirs"
import { describe, expect, it } from "vitest"
import type { Foe } from "@/src/sim/foes/foe"
import { sendHome } from "@/src/sim/stepFoes"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { alone, foesOf, knackIn, put, putLord } from "./arena"
import { plantAt, sewn, whatOf } from "./deeds"

/* Page One copies itself. The copies are worth nothing, to no hero. */

/** Something that is as weak as a copy, or one. */
const page = (run: Run, aside: number, isCopy = true): Foe => {
  const foe = put(run, "leaflet", aside)
  return Object.assign(foe, { health: 1, isCopy, moodSteps: -10_000 })
}
const fell = (run: Run, foe: Foe) => {
  hurtFoe(run, foe, 10, 1, { kind: "swing" })
  expect(foesOf(run)).not.toContain(foe)
}

describe("a copy", () => {
  it("is what Page One makes of itself, and stays one", () => {
    const run = alone("miller")
    const lord = putLord(run, "leaflet", 5)
    if (lord.reign) lord.reign.attacks = 1
    playUntil(run, () => foesOf(run).length > 1)
    const copies = foesOf(run).filter(({ isCopy }) => isCopy)
    expect(copies).toHaveLength(foesOf(run).length - 1)
    expect(lord.isCopy).toBe(false)
    expect(sendHome(copies).every(({ isCopy }) => isCopy)).toBe(true)
  })

  it.each([true, false])("leaves gold and health: not if it is one", (is) => {
    const run = alone("miller")
    run.stats = { ...run.stats, healthPerFoe: 5 }
    run.hero.health = 10
    fell(run, page(run, 2, is))
    expect(run.rooms[run.at].loot.length > 0).toBe(!is)
    expect(run.hero.health > 10).toBe(!is)
  })

  it.each([true, false])("grinds no flour for the miller: %s", (is) => {
    const run = alone("miller")
    const miller = knackIn(run, "miller")
    miller.handfuls = 0
    const { grist } = miller
    fell(run, page(run, 2, is))
    expect(miller.grist > grist || miller.handfuls > 0).toBe(!is)
  })

  it.each([true, false])("leaves no flower where it falls: %s", (is) => {
    const run = alone("foxglove")
    fell(run, page(run, 2, is))
    const { flowers, seeds } = knackIn(run, "foxglove")
    expect(flowers.length + seeds.length).toBe(is ? 0 : 1)
  })

  it("doesn't open one when the fireflies sting it either", () => {
    const opened = (isCopy: boolean) => {
      const run = alone("foxglove")
      // They fly out to each note of her fiddle.
      run.weapon = "fiddle"
      run.stats = statsOf(run.heir, {}, { weapon: "fiddle" })
      const foe = page(run, 4, isCopy)
      plantAt(run, { x: run.hero.x + 600, y: run.hero.y })
      const [flower] = knackIn(run, "foxglove").flowers
      flower.isOpen = false
      // Her light goes the other way.
      play(run, { attack: true, left: true }, 1)
      // It sways, and is to be in their way out, not in their way home.
      const { x, y } = foe
      for (let i = 0; i < 90; i += 1) {
        Object.assign(foe, { x, y })
        play(run, {}, 1)
      }
      expect(foesOf(run)).toHaveLength(0)
      return flower.isOpen
    }
    expect(opened(false)).toBe(true)
    expect(opened(true)).toBe(false)
  })

  it("isn't caught by an open one, which waits for something better", () => {
    const run = alone("foxglove")
    const copy = page(run, 3)
    plantAt(run, copy)
    play(run, {}, 5)
    expect(knackIn(run, "foxglove").flowers[0]).toMatchObject({
      isOpen: true,
      foe: null,
    })
  })

  it("has nothing on it for the magpie, who goes for another", () => {
    const run = alone("magpie")
    page(run, 1.5)
    const events = play(run, { spell: true }, 14)
    expect(whatOf(events)).not.toContain("stole")
    const other = put(run, "sloshpot", 2.5)
    playUntil(run, ({ hero }) => hero.move === "free")
    play(run, {}, 2)
    events.push(...play(run, { spell: true }, 14))
    expect(whatOf(events)).toContain("stole")
    expect(knackIn(run, "magpie").robbed).toHaveProperty(`${other.id}`)
  })

  it("pays no fine", () => {
    const run = alone("magpie")
    const copy = page(run, 2)
    knackIn(run, "magpie").debts[copy.id] = { blows: 3, rest: 0 }
    fell(run, copy)
    expect(run.rooms[run.at].loot).toEqual([])
  })

  it("isn't sewn, but torn by the needle, even when nothing hurts it yet", () => {
    const run = alone("grandmother")
    const copy = page(run, 3)
    copy.safeSteps = 40
    const behind = put(run, "sloshpot", 5)
    play(run, { spell: true }, 1)
    const { knots } = knackIn(run, "grandmother")
    playUntil(run, () => knackIn(run, "grandmother").needle === null)
    const sewnTo = knackIn(run, "grandmother").knots.map(({ foe }) => foe)
    expect(knots).toEqual([])
    expect(sewnTo).toEqual([behind.id])
  })

  it("sends no blow along the thread", () => {
    const run = alone("grandmother")
    const copy = page(run, 2)
    const other = put(run, "sloshpot", 5)
    sewn(run, copy, other)
    fell(run, copy)
    expect(other.health).toBe(10_000)
  })
})
