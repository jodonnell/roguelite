import { describe, expect, it } from "vitest"
import { drawHeirs, statsOf } from "@/src/sim/heirs"
import { heroes } from "@/src/sim/heroes"
import { hurtHero } from "@/src/sim/hurt"
import { quirks, type QuirkName } from "@/src/sim/quirks"
import { seedRandom } from "@/src/sim/random"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "./play"

describe("the heirs to choose from", () => {
  const heirsOf = (seed: number) => drawHeirs({ random: seedRandom(seed) })
  const many = Array.from({ length: 200 }, (_, seed) => heirsOf(seed))

  it("are three different heroes with different names", () => {
    for (const heirs of many) {
      expect(heirs).toHaveLength(3)
      expect(new Set(heirs.map(({ hero }) => hero)).size).toBe(3)
      expect(new Set(heirs.map(({ name }) => name)).size).toBe(3)
    }
  })

  it("are the same for the same seed", () => {
    expect(heirsOf(4)).toEqual(heirsOf(4))
  })

  it("show every hero and every quirk sooner or later", () => {
    const all = many.flat()
    expect(new Set(all.map(({ hero }) => hero)).size).toBe(
      Object.keys(heroes).length,
    )
    expect(new Set(all.map(({ quirk }) => quirk)).size).toBe(
      Object.keys(quirks).length,
    )
  })
})

describe("the quirks", () => {
  const ROOM = `
################
#..............#
#..............#
#..............#
#..............#
#..............#
#..............#
#......@.......#
################
`
  /** The same heir, with a quirk and without. */
  const withQuirk = (quirk: QuirkName) => {
    const heir = { name: "Wren", hero: "bellguard", quirk } as const
    return runIn(ROOM, { heir, stats: statsOf(heir, {}) })
  }
  const without = () => withQuirk("storyteller")

  const bounceHeight = (run: Run) => {
    const floor = run.hero.y
    run.rooms[run.at].grid = run.rooms[run.at].grid.map((row, y) =>
      y === 7 ? row.map((cell) => (cell === "empty" ? "spikes" : cell)) : row,
    )
    run.hero.y -= 200
    run.hero.isGrounded = false
    play(run, {}, 1)
    play(run, { down: true, attack: true }, 1)
    playUntil(run, ({ hero }) => hero.move === "free")
    playUntil(run, ({ hero }) => hero.vy >= 0)
    return floor - run.hero.y
  }

  it("let a featherlight heir float down while jump is held", () => {
    const stepsInAir = (run: Run) => {
      let steps = 0
      play(run, { jump: true }, 1)
      while (!run.hero.isGrounded) {
        play(run, { jump: true }, 1)
        steps += 1
      }
      return steps
    }
    expect(stepsInAir(withQuirk("featherlight"))).toBeGreaterThan(
      stepsInAir(without()) * 1.3,
    )
  })

  it("make an heir with hiccups hop now and then", () => {
    const run = withQuirk("hiccups")
    playUntil(run, ({ hero }) => !hero.isGrounded)
    playUntil(run, ({ hero }) => hero.isGrounded)
  })

  it("make an heir with a hole in the pocket drop gold when hurt", () => {
    const run = withQuirk("holeInPocket")
    run.gold = 100
    hurtHero(run, 1, 0)
    expect(run.gold).toBeLessThan(100)
    const dropped = run.rooms[run.at].loot.reduce(
      (sum, { value }) => sum + value,
      0,
    )
    expect(run.gold + dropped).toBe(100)
    expect(run.stats.goldShare).toBeGreaterThan(without().stats.goldShare)
  })

  it("let a moth take the first hit in a room", () => {
    const run = withQuirk("mothFriend")
    const { health } = run.hero
    hurtHero(run, 5, 0)
    expect(run.hero.health).toBe(health)
    playUntil(run, ({ hero }) => hero.safeSteps === 0)
    hurtHero(run, 5, 0)
    expect(run.hero.health).toBeLessThan(health)
  })

  it("let springy heels bounce higher", () => {
    expect(bounceHeight(withQuirk("springHeels"))).toBeGreaterThan(
      bounceHeight(without()) * 1.3,
    )
  })
})
