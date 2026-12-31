import { describe, expect, it } from "vitest"
import { MANY_GONE } from "@/src/sim/almanac"
import { drawHeirs, type Heir, statsOf } from "@/src/sim/heirs"
import { heroes } from "@/src/sim/heroes"
import { hurtHero } from "@/src/sim/hurt"
import type { Ancestor } from "@/src/sim/legacy"
import { quirks, type QuirkName } from "@/src/sim/quirks"
import { seedRandom } from "@/src/sim/random"
import { LONGEST_TALE } from "@/src/sim/tales"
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

describe("the heirs of a family", () => {
  /** One who went before, and never had a thing to do with those drawn here. */
  const elder: Ancestor = {
    name: "Wren Underbell",
    hero: "miller",
    quirk: "goose",
    gold: 30,
    rooms: 4,
    hasWon: false,
  }
  const elders = (count: number) => Array.from({ length: count }, () => elder)
  /** Very many heirs that come after these, as if all had opened by then. */
  const after = (family: readonly Ancestor[]) =>
    Array.from({ length: 300 }, (_, seed) =>
      drawHeirs({ random: seedRandom(seed), family }, MANY_GONE),
    )
  const surnameOf = ({ name }: Heir) => name.split(" ")[1]

  it("take after somebody now and then, in name and in something else", () => {
    const heirs = after([elder]).flat()
    const alike = heirs.filter((heir) => surnameOf(heir) === "Underbell")
    expect(alike.length).toBeGreaterThan(heirs.length / 10)
    expect(alike.length).toBeLessThan(heirs.length / 2)
    // Whoever has the name has the hero or the quirk as well.
    for (const { hero, quirk } of alike) {
      expect([hero, quirk]).toSatisfy(
        () => hero === elder.hero || quirk === elder.quirk,
      )
    }
    for (const way of ["hero", "quirk"] as const) {
      expect(alike.some((heir) => heir[way] === elder[way])).toBe(true)
    }
  })

  it("have two quirks only when it is an old one, and even then not all", () => {
    const seconds = (count: number) =>
      after(elders(count))
        .flat()
        .filter(({ second }) => second !== undefined)
    expect(seconds(0)).toEqual([])
    expect(seconds(1)).toEqual([])
    const many = seconds(30).length
    expect(many).toBeGreaterThan(100)
    expect(many).toBeLessThan(500)
  })

  it("never share a hero, a quirk or a name with each other", () => {
    for (const heirs of after(elders(30))) {
      const quirksHere = heirs.flatMap(({ quirk, second }) =>
        second ? [quirk, second] : [quirk],
      )
      expect(new Set(quirksHere).size).toBe(quirksHere.length)
      expect(new Set(heirs.map(({ hero }) => hero)).size).toBe(heirs.length)
      expect(new Set(heirs.map(surnameOf)).size).toBe(heirs.length)
    }
  })

  it("aren't called like one who has only just gone", () => {
    for (const { name } of after([elder]).flat()) {
      expect(name.split(" ")[0]).not.toBe("Wren")
    }
  })

  it("each have a tale that is short enough, and speaks of the last one", () => {
    const first = after([]).flat()
    const later = after([elder]).flat()
    for (const { tale = "" } of [...first, ...later]) {
      expect(tale).toMatch(/^[A-Z].*\.$/)
      expect(tale).not.toContain("#")
      expect(tale.length).toBeLessThanOrEqual(LONGEST_TALE)
    }
    expect(first.every(({ tale }) => !tale?.includes("Wren"))).toBe(true)
    expect(later.every(({ tale }) => tale?.includes("Wren"))).toBe(true)
    expect(new Set(later.map(({ tale }) => tale)).size).toBeGreaterThan(700)
  })

  it("never end their tales alike when they stand side by side", () => {
    for (const heirs of [...after([]), ...after([elder])]) {
      const ends = heirs.map(({ tale }) => tale?.split(", and ").at(-1))
      expect(new Set(ends).size).toBe(heirs.length)
    }
  })

  it("speak otherwise of one who has won", () => {
    const winner = { ...elder, hasWon: true }
    const ends = (family: Ancestor[]) =>
      new Set(
        after(family)
          .flat()
          .map(({ tale }) => tale?.split(", and ").at(-1)),
      )
    const plain = ends([elder])
    expect([...ends([winner])].some((end) => !plain.has(end))).toBe(true)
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
