import { expect, it } from "vitest"
import { comesFirst } from "@/src/sound/first"
import type { Cue } from "@/src/sound/cues"
import { readBook } from "@/scripts/sounds/book"

const book = readBook()
const heard = (group: string) =>
  book[group].map(({ name, cue }): [string, Cue] => [name, cue])

it("puts every warning, and every cry of the hero, over all else", () => {
  const cries = heard("the hero").filter(([name]) => name.endsWith("is hurt"))
  for (const [name, cue] of [...heard("warnings"), ...cries]) {
    expect(comesFirst(cue), name).toBe(true)
  }
})

it("lets coins, hits and swings make way for them", () => {
  const others = [...heard("finds"), ...heard("knacks")]
  expect(others.filter(([, cue]) => comesFirst(cue))).toEqual([])
})
