import { describe, expect, it } from "vitest"
import { candles } from "@/src/sim/candles"
import { findNames, findOf } from "@/src/sim/finds"
import { sets } from "@/src/sim/gear"
import { quirks } from "@/src/sim/quirks"
import { spells } from "@/src/sim/spells"
import { weapons } from "@/src/sim/weapons"

/** One reads no more than this before one has to choose. */
const MOST_WORDS = 8

/** What is told of each thing first. A joke may follow, but never comes instead. */
const told: readonly (readonly [string, string])[] = [
  ...Object.entries(candles).map(([name, { rule }]) => [name, rule] as const),
  ...findNames.map((name) => [name, findOf(name).does] as const),
  ...Object.entries(quirks).map(([name, one]) => [name, one.blurb] as const),
  ...Object.entries(spells).map(([name, one]) => [name, one.blurb] as const),
  ...Object.entries(weapons).map(([name, one]) => [name, one.blurb] as const),
  ...Object.entries(sets).flatMap(([name, { two, four }]) => [
    [`two of ${name}`, two] as const,
    [`four of ${name}`, four] as const,
  ]),
]

describe("the first words about a thing", () => {
  it.each(told)("are few and end soon: %s", (_, words) => {
    const [first] = words.split(/(?<=[.!?]) /)
    expect(first).toMatch(/[.!?]$/)
    expect(first.split(" ").length, first).toBeLessThanOrEqual(MOST_WORDS)
  })

  it.each(told)("are those that a player uses: %s", (_, words) => {
    expect(words).not.toMatch(/\b(foes?|blows?|fell|felled|lord|storey)\b/i)
  })
})
