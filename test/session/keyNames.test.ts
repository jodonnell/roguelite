import { createKeyNames } from "@/src/session/keyNames"
import { fakeStorage } from "./fakeStorage"

describe("the names of keys", () => {
  it("are those of an American keyboard, until it is known better", () => {
    const { nameOf } = createKeyNames(fakeStorage())
    expect(
      ["KeyZ", "Digit4", "Space", "ArrowUp", "Numpad7", "ShiftLeft"].map(
        nameOf,
      ),
    ).toEqual(["Z", "4", "Space", "up", "Num 7", "Left Shift"])
  })

  it("are learned as keys are pressed, and are known the next time", () => {
    const storage = fakeStorage()
    const names = createKeyNames(storage)
    expect(names.learn({ code: "KeyZ", key: "y" })).toBe(true)
    expect(names.learn({ code: "KeyZ", key: "y" })).toBe(false)
    expect(names.nameOf("KeyZ")).toBe("Y")
    expect(createKeyNames(storage).nameOf("KeyZ")).toBe("Y")
  })

  it("aren't taken from a key that says something else than its name", () => {
    const names = createKeyNames(fakeStorage())
    for (const event of [
      { code: "KeyQ", key: "@", altKey: true },
      { code: "Comma", key: ";", shiftKey: true },
      { code: "Backquote", key: "Dead" },
      { code: "Digit1", key: "&" },
      { code: "Space", key: " " },
    ]) {
      expect(names.learn(event)).toBe(false)
    }
  })

  it("come all at once from a browser that knows them", () => {
    const names = createKeyNames(fakeStorage())
    const french = [
      ["KeyQ", "a"],
      ["KeyW", "z"],
      ["Minus", ")"],
    ] as const
    expect(names.learnAll(french)).toBe(true)
    expect(["KeyQ", "KeyW", "Minus"].map(names.nameOf)).toEqual(["A", "Z", ")"])
  })

  it("begin anew if what was kept makes no sense", () => {
    for (const keyNames of ["{", "null", '{"KeyZ":7,"Space":"x"}']) {
      const { nameOf } = createKeyNames(fakeStorage({ keyNames }))
      expect([nameOf("KeyZ"), nameOf("Space")]).toEqual(["Z", "Space"])
    }
  })
})
