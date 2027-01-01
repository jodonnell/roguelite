import { describe, expect, it } from "vitest"
import { MANY_GONE } from "@/src/sim/almanac"
import { drawRingers, type Ringer, statsOf } from "@/src/sim/ringers"
import { heroes, type HeroName } from "@/src/sim/heroes"
import { hurtHero } from "@/src/sim/hurt"
import type { Gone } from "@/src/sim/guild"
import { quirks, type QuirkName } from "@/src/sim/quirks"
import { seedRandom } from "@/src/sim/random"
import { LONGEST_TALE } from "@/src/sim/tales"
import type { Run } from "@/src/sim/state"
import type { Levels } from "@/src/sim/upgrades"
import { FIRST_HEROES } from "@/src/sim/upgrades/eggs"
import { parts } from "@/src/sim/parts"
import { play, playUntil, runIn } from "./play"

describe("the ringers to choose from", () => {
  const ringersOf = (seed: number) => drawRingers({ random: seedRandom(seed) })
  const many = Array.from({ length: 200 }, (_, seed) => ringersOf(seed))

  it("are three different heroes with different names", () => {
    for (const ringers of many) {
      expect(ringers).toHaveLength(3)
      expect(new Set(ringers.map(({ hero }) => hero)).size).toBe(3)
      expect(new Set(ringers.map(({ name }) => name)).size).toBe(3)
    }
  })

  it("are the same for the same seed", () => {
    expect(ringersOf(4)).toEqual(ringersOf(4))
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

describe("the kinds of ringers", () => {
  const draws = (levels: Levels, before: readonly Gone[] = []) =>
    Array.from({ length: 100 }, (_, seed) =>
      drawRingers(
        { random: seedRandom(seed), ringers: before, levels },
        MANY_GONE,
      ).map(({ hero }) => hero),
    )
  const of = (hero: HeroName): Gone => ({
    name: "Wren Underbell",
    hero,
    quirk: "goose",
    gold: 30,
    rooms: 4,
    hasWon: false,
  })

  it("are four for a new guild, and more once their eggs have hatched", () => {
    expect(new Set(draws({}).flat())).toEqual(new Set(FIRST_HEROES))
    const more = draws({ anglerComes: 1 }).flat()
    expect(new Set(more)).toEqual(new Set([...FIRST_HEROES, "angler"]))
  })

  it("have whoever has just hatched among the next three", () => {
    const before = FIRST_HEROES.map(of)
    for (const ringers of draws({ anglerComes: 1 }, before)) {
      expect(ringers).toContain("angler")
    }
    const met = { ...of("angler"), lords: 1 }
    const known = draws({ anglerComes: 1 }, [...before, met, met])
    expect(known.some((ringers) => !ringers.includes("angler"))).toBe(true)
  })
})

describe("the hero that a guild has just learned", () => {
  const gone = (more: Partial<Gone> = {}): Gone => ({
    name: "Wren Underbell",
    hero: "miller",
    quirk: "goose",
    gold: 30,
    rooms: 4,
    hasWon: false,
    ...more,
  })
  const byLord = gone({
    felledBy: { type: "foe", kind: "tollcrab", isChampion: false },
  })
  const byFoe = gone({
    felledBy: { type: "foe", kind: "biter", isChampion: false },
  })
  const firsts = (before: readonly Gone[]) =>
    Array.from(
      { length: 60 },
      (_, seed) =>
        drawRingers({
          random: seedRandom(seed),
          ringers: before,
          levels: {},
        })[0].hero,
    )

  it("is on offer again until two of them have met a lord", () => {
    for (const before of [[byFoe], [byLord], [byLord, byFoe, byFoe]]) {
      expect(new Set(firsts(before))).toEqual(new Set(["miller"]))
    }
  })

  it("comes by chance after that, as all others do", () => {
    const beyond = gone({ part: 1, lords: 1 })
    for (const before of [
      [byLord, byLord],
      [beyond, byLord, byFoe],
    ]) {
      expect(new Set(firsts(before)).size).toBeGreaterThan(1)
    }
  })

  it("leaves room for whoever is new to the guild", () => {
    for (let seed = 0; seed < 60; seed += 1) {
      const ringers = drawRingers({
        random: seedRandom(seed),
        ringers: [byFoe],
        levels: {},
      })
      for (const { hero } of ringers.slice(1)) expect(hero).not.toBe("miller")
    }
  })
})

describe("the ringers of a guild", () => {
  /** One who went before, and never had a thing to do with those drawn here. */
  const elder: Gone = {
    name: "Wren Underbell",
    hero: "miller",
    quirk: "goose",
    gold: 30,
    rooms: 4,
    hasWon: false,
  }
  const elders = (count: number) => Array.from({ length: count }, () => elder)
  /** Very many ringers that come after these, as if all had opened by then. */
  const after = (before: readonly Gone[]) =>
    Array.from({ length: 300 }, (_, seed) =>
      drawRingers({ random: seedRandom(seed), ringers: before }, MANY_GONE),
    )
  const surnameOf = ({ name }: Ringer) => name.split(" ")[1]

  it("have learned from somebody now and then, as their tale says", () => {
    const ringers = after([elder]).flat()
    const taught = /taught by Wren|Wren wore|old things of Wren/
    const caught = /up from Wren|blames Wren|as bad as Wren/
    const learned = ringers.filter(({ tale = "" }) => taught.test(tale))
    const odd = ringers.filter(({ tale = "" }) => caught.test(tale))
    const alike = learned.length + odd.length
    expect(alike).toBeGreaterThan(ringers.length / 10)
    expect(alike).toBeLessThan(ringers.length / 2)
    expect(learned.length).toBeGreaterThan(0)
    expect(odd.length).toBeGreaterThan(0)
    expect(learned.every(({ hero }) => hero === elder.hero)).toBe(true)
    expect(odd.every(({ quirk }) => quirk === elder.quirk)).toBe(true)
  })

  it("never have the last name of one who went before, as nobody is related", () => {
    for (const ringer of after([elder]).flat()) {
      expect(surnameOf(ringer)).not.toBe(surnameOf(elder))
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
    for (const ringers of after(elders(30))) {
      const quirksHere = ringers.flatMap(({ quirk, second }) =>
        second ? [quirk, second] : [quirk],
      )
      expect(new Set(quirksHere).size).toBe(quirksHere.length)
      expect(new Set(ringers.map(({ hero }) => hero)).size).toBe(ringers.length)
      expect(new Set(ringers.map(surnameOf)).size).toBe(ringers.length)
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
    for (const ringers of [...after([]), ...after([elder])]) {
      const ends = ringers.map(({ tale }) => tale?.split(", and ").at(-1))
      expect(new Set(ends).size).toBe(ringers.length)
    }
  })

  it("speak of how deep in the castle the last one got", () => {
    const deep = after([{ ...elder, part: 2, lords: 1 }]).flat()
    const shallow = after([elder]).flat()
    const isTold = ({ tale }: Ringer) => !!tale?.includes(parts[2].name)
    expect(deep.some(isTold)).toBe(true)
    expect(shallow.some(isTold)).toBe(false)
    for (const { tale = "" } of deep) {
      expect(tale).not.toContain("@")
      expect(tale.length).toBeLessThanOrEqual(LONGEST_TALE)
    }
  })

  it("speak otherwise of one who has won", () => {
    const winner = { ...elder, hasWon: true }
    const ends = (before: Gone[]) =>
      new Set(
        after(before)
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
  /** The same ringer, with a quirk and without. */
  const withQuirk = (quirk: QuirkName) => {
    const ringer = { name: "Wren", hero: "bellguard", quirk } as const
    return runIn(ROOM, { ringer, stats: statsOf(ringer, {}) })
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

  it("let a featherlight ringer float down while jump is held", () => {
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

  it("make a ringer with hiccups hop now and then", () => {
    const run = withQuirk("hiccups")
    playUntil(run, ({ hero }) => !hero.isGrounded)
    playUntil(run, ({ hero }) => hero.isGrounded)
  })

  it("make a ringer with a hole in the pocket drop gold when hurt", () => {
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
