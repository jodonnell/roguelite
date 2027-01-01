import { describe, expect, it } from "vitest"
import { type FoeName, foes } from "@/src/sim/foes"
import type { FoeKind } from "@/src/sim/foes/foe"
import type { Heir } from "@/src/sim/heirs"
import type { Ancestor } from "@/src/sim/legacy"
import { parts } from "@/src/sim/parts"
import { withVows } from "@/src/sim/promises"
import type { Vow } from "@/src/sim/promises/vow"
import { atHome, by, gone } from "./family"

const THREE: readonly Heir[] = [
  { name: "Ada Tully", hero: "bellguard", quirk: "goose" },
  { name: "Ben Hollow", hero: "miller", quirk: "hiccups" },
  { name: "Cleo Marsh", hero: "foxglove", quirk: "magnetic" },
]
const SEEDS = Array.from({ length: 40 }, (_, seed) => seed)

const vowsOf = (
  family: readonly Ancestor[],
  random = 1,
  more: { deepest?: number; wins?: number } = {},
): Vow[] =>
  withVows(THREE, { random, family, deepest: 0, wins: 0, ...more }).map(
    ({ vow }) => {
      if (!vow) throw new Error("Somebody promises nothing")
      return vow
    },
  )
const kindsOf = (vows: readonly Vow[]) => vows.map(({ kind }) => kind)

describe("what the three promise", () => {
  it("is nothing as long as nobody has gone before", () => {
    const heirs = withVows(THREE, {
      random: 1,
      family: [],
      deepest: 0,
      wins: 0,
    })
    expect(heirs).toEqual(THREE)
  })

  it("is three different things from the second ringer on", () => {
    for (const random of SEEDS) {
      for (const family of [
        [gone("Wren Hill")],
        [gone("Wren Hill", { felledBy: { type: "spikes" } })],
        [gone("Maud Lark"), gone("Wren Hill", by("tollcrab"))],
      ])
        expect(new Set(kindsOf(vowsOf(family, random))).size).toBe(3)
    }
  })

  it("is never twice the same, even if little has happened", () => {
    for (const random of SEEDS) {
      const family = [gone("Wren Hill", atHome)]
      const vows = vowsOf(family, random, {
        deepest: parts.length - 1,
        wins: 1,
      })
      expect(new Set(vows.map((vow) => JSON.stringify(vow))).size).toBe(3)
    }
  })

  it("always has the hat of the last one among it, if that was lost", () => {
    for (const random of SEEDS) {
      const vows = vowsOf([gone("Maud Lark"), gone("Wren Hill")], random)
      expect(vows).toContainEqual(
        expect.objectContaining({
          kind: "hat",
          of: { name: "Wren Hill", hero: "grandmother" },
          part: 0,
          isLast: true,
        }),
      )
    }
  })

  it("has no hat of who is at home, nor one that was fetched", () => {
    const fetched = [
      gone("Wren Hill"),
      gone("Maud Lark", { ...atHome, hats: ["Wren Hill"] }),
    ]
    for (const random of SEEDS)
      expect(kindsOf(vowsOf(fetched, random))).not.toContain("hat")
  })

  it("has an older hat sometimes, once the last one is home", () => {
    const family = [gone("Wren Hill"), gone("Maud Lark", atHome)]
    const all = SEEDS.flatMap((random) => vowsOf(family, random))
    expect(all).toContainEqual(
      expect.objectContaining({ kind: "hat", isLast: false }),
    )
  })

  it("has the hat with the hero that is still being learned", () => {
    for (const random of SEEDS)
      expect(vowsOf([gone("Wren Hill")], random)[0].kind).toBe("hat")
  })

  it("lets anybody have the hat later on", () => {
    const family = [1, 2, 3].map((i) => gone(`Wren ${i}`, by("tollcrab")))
    const firsts = SEEDS.map((random) => vowsOf(family, random)[0].kind)
    expect(new Set(firsts).size).toBeGreaterThan(1)
  })

  it("is the same each time that it is asked", () => {
    const family = [gone("Maud Lark"), gone("Wren Hill")]
    expect(vowsOf(family, 7)).toEqual(vowsOf(family, 7))
  })
})

describe("a score to settle", () => {
  it("is never with a lord that nobody is led to", () => {
    const secret = (Object.keys(foes) as FoeName[]).filter(
      (kind) => (foes[kind] as FoeKind).isSecret,
    )
    expect(secret.length).toBeGreaterThan(0)
    for (const kind of secret) {
      const family = [gone("Wren Hill", { ...by(kind), part: 4 })]
      for (const random of SEEDS)
        expect(kindsOf(vowsOf(family, random))).not.toContain("score")
    }
  })

  const scoresOf = (family: readonly Ancestor[]) =>
    SEEDS.flatMap((random) => vowsOf(family, random)).filter(
      (vow) => vow.kind === "score",
    )

  it("is with the kind of foe that felled somebody, where that was", () => {
    const [score] = scoresOf([gone("Wren Hill", { ...by("overdue"), part: 1 })])
    expect(score).toMatchObject({ foe: "overdue", part: 1 })
    expect(score.of.name).toBe("Wren Hill")
  })

  it("is with no spikes, nor with the hunter", () => {
    expect(
      scoresOf([
        gone("Wren Hill", { felledBy: { type: "spikes" } }),
        gone("Maud Lark", by("vespergilt")),
      ]),
    ).toEqual([])
  })

  it("is settled once somebody has kept that promise", () => {
    const vow: Vow = {
      kind: "score",
      of: { name: "Wren Hill", hero: "grandmother" },
      foe: "biter",
      part: 0,
      isLast: true,
      pays: 50,
    }
    const family = [
      gone("Wren Hill"),
      gone("Maud Lark", { ...atHome, vow, hasKept: true }),
    ]
    expect(scoresOf(family)).toEqual([])
  })

  it("is settled once somebody has beaten that lord", () => {
    const family = [
      gone("Wren Hill", by("tollcrab")),
      gone("Maud Lark", {
        part: 1,
        lords: 1,
        felledBy: { type: "spikes" },
      }),
    ]
    expect(scoresOf(family)).toEqual([])
  })
})

describe("gold to bring home", () => {
  const goldOf = (family: readonly Ancestor[]) =>
    SEEDS.flatMap((random) => vowsOf(family, random)).flatMap((vow) =>
      vow.kind === "gold" ? [vow.gold] : [],
    )[0]

  it("is more than what the last ones had on them", () => {
    const family = [gone("Wren Hill", { lost: 400 })]
    expect(goldOf(family)).toBeGreaterThan(400)
    expect(goldOf([gone("Wren Hill", { lost: 2000 })])).toBeGreaterThan(2000)
  })

  it("is some, even after who had next to nothing", () => {
    expect(goldOf([gone("Wren Hill", { lost: 3 })])).toBeGreaterThan(100)
  })
})

describe("what nobody has done", () => {
  const firstsOf = (more: Parameters<typeof vowsOf>[2]) =>
    SEEDS.flatMap((random) =>
      vowsOf([gone("Wren Hill", atHome)], random, more),
    ).flatMap((vow) => (vow.kind === "first" ? [vow.part] : []))

  it("is the next part of the castle, and at the end the bell", () => {
    expect(new Set(firstsOf({ deepest: 1 }))).toEqual(new Set([2]))
    const last = parts.length - 1
    expect(new Set(firstsOf({ deepest: last }))).toEqual(new Set([last + 1]))
    expect(firstsOf({ deepest: last, wins: 1 })).toEqual([])
  })
})

describe("what a promise pays", () => {
  it("grows with what a run brings, and is less than that", () => {
    const paysAfter = (lost: number) => {
      const vows = vowsOf([gone("Wren Hill", { lost })])
      return Math.max(...vows.map(({ pays }) => pays))
    }
    expect(paysAfter(2000)).toBeGreaterThan(paysAfter(500))
    expect(paysAfter(2000)).toBeLessThan(2000)
    expect(paysAfter(0)).toBeGreaterThan(0)
  })
})
