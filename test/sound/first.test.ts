import { expect, it } from "vitest"
import { rankOf } from "@/src/sound/first"
import type { Cue } from "@/src/sound/cues"
import { readBook } from "@/scripts/sounds/book"

const book = readBook()
const heard = (group: string) =>
  book[group].map(({ name, cue }): [string, Cue] => [name, cue])

it("puts the cry of the hero over every warning, and those over all else", () => {
  for (const [name, cue] of heard("the hero")) {
    if (name.endsWith("is hurt")) expect(rankOf(cue), name).toBe("hurt")
  }
  for (const [name, cue] of heard("warnings")) {
    expect(rankOf(cue), name).toBe("warning")
  }
})

it("lets finds and knacks make way for them", () => {
  const others = [...heard("finds"), ...heard("knacks")]
  expect(others.filter(([, cue]) => rankOf(cue) !== "other")).toEqual([])
})
