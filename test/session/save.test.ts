import { describe, expect, it } from "vitest"
import { loadLegacy } from "@/src/session/save"
import { openStorage } from "@/src/session/storage"
import { createLegacy } from "@/src/sim/legacy"

const SEED = 5
const load = (text: string | null) =>
  loadLegacy({ getItem: () => text, setItem: () => {} }, SEED)

describe("the save", () => {
  it("is read as it was written", () => {
    const legacy = { ...createLegacy(9), gold: 70, levels: { porridge: 2 } }
    expect(load(JSON.stringify(legacy))).toEqual(legacy)
  })

  it.each([
    "{cut o",
    "null",
    "5",
    '{"gold":null}',
    '{"gold":"9"}',
    '{"levels":null}',
    '{"family":{}}',
  ])("begins anew if it is broken: %s", (text) => {
    expect(load(text)).toEqual(createLegacy(SEED))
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
