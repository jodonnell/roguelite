import { describe, expect, it } from "vitest"
import { loadGuild } from "@/src/session/save"
import { openStorage } from "@/src/session/storage"
import { createGuild } from "@/src/sim/guild"

const SEED = 5
const load = (text: string | null) =>
  loadGuild({ getItem: () => text, setItem: () => {} }, SEED)

describe("the save", () => {
  it("is read as it was written", () => {
    const guild = { ...createGuild(9), gold: 70, levels: { porridge: 2 } }
    expect(load(JSON.stringify(guild))).toEqual(guild)
  })

  it.each([
    "{cut o",
    "null",
    "5",
    '{"gold":null}',
    '{"gold":"9"}',
    '{"levels":null}',
    '{"ringers":{}}',
  ])("begins anew if it is broken: %s", (text) => {
    expect(load(text)).toEqual(createGuild(SEED))
  })
})

describe("the storage", () => {
  it("is the browser's, if there is one", () => {
    const texts = new Map<string, string>()
    const storage = openStorage(() => ({
      getItem: (key) => texts.get(key) ?? null,
      setItem: (key, text) => texts.set(key, text),
    }))
    storage.setItem("gold", "3")
    expect(texts.get("gold")).toBe("3")
    expect(storage.getItem("gold")).toBe("3")
  })

  it("lasts as long as the page, where the browser forbids it", () => {
    const storage = openStorage(() => {
      throw new Error("Denied")
    })
    expect(storage.getItem("gold")).toBe(null)
    storage.setItem("gold", "3")
    expect(storage.getItem("gold")).toBe("3")
  })
})
