import { expect, it } from "vitest"
import { createFewTimes } from "@/src/draw/foes/fewTimes"

it("says a thing a few times, also if the game was closed meanwhile", () => {
  const kept = new Map<string, string>()
  const storage = {
    getItem: (key: string) => kept.get(key) ?? null,
    setItem: (key: string, value: string) => void kept.set(key, value),
    removeItem: (key: string) => void kept.delete(key),
  }
  const begin = () => createFewTimes(storage, "steam", 3)
  const first = begin()
  expect([first.ask(), first.ask()]).toEqual([true, true])
  const later = begin()
  expect([later.ask(), later.ask(), later.ask()]).toEqual([true, false, false])
})
