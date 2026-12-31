import {
  ACTIONS,
  type Bindings,
  createBindings,
  SLOTS,
} from "@/src/session/bindings"
import { NO_INPUT } from "@/src/sim/input"
import { fakeStorage } from "./fakeStorage"

const all = (bindings: Bindings) =>
  ACTIONS.flatMap((action) =>
    (["keys", "pad"] as const).flatMap((kind) => bindings.of(action, kind)),
  )

let storage: ReturnType<typeof fakeStorage>
let bindings: Bindings
beforeEach(() => {
  storage = fakeStorage()
  bindings = createBindings(storage)
})

describe("what the keys do", () => {
  it("is something else for each of them, and all that a hero does has one", () => {
    expect(new Set(all(bindings)).size).toBe(all(bindings).length)
    for (const action of Object.keys(NO_INPUT) as (keyof typeof NO_INPUT)[]) {
      expect(bindings.of(action, "keys")).not.toEqual([])
      expect(bindings.of(action, "pad")).not.toEqual([])
    }
  })

  it("doesn't name Shift first, which Windows asks about", () => {
    for (const action of ACTIONS) {
      expect(bindings.of(action, "keys")[0]).not.toMatch(/Shift/)
    }
  })

  it("can be set anew, and is the same when the game is opened again", () => {
    const [old] = bindings.of("jump", "keys")
    expect(bindings.set("jump", "keys", 0, "KeyQ")).toEqual({ type: "set" })
    const again = createBindings(storage)
    expect(again.of("jump", "keys")[0]).toBe("KeyQ")
    expect(again.actionOf("KeyQ")).toBe("jump")
    expect(again.actionOf(old)).toBeUndefined()
  })

  it("is swapped if the key had something else to do", () => {
    const [jump] = bindings.of("jump", "keys")
    const [attack] = bindings.of("attack", "keys")
    const outcome = bindings.set("jump", "keys", 0, attack)
    expect(outcome).toEqual({ type: "swapped", other: "attack" })
    expect(bindings.of("jump", "keys")[0]).toBe(attack)
    expect(bindings.of("attack", "keys")[0]).toBe(jump)
  })

  it("is taken from another that has more, into an empty place", () => {
    const free = bindings.of("attack", "keys").length
    expect(free).toBeLessThan(SLOTS)
    const [, second] = bindings.of("dash", "keys")
    const outcome = bindings.set("attack", "keys", free, second)
    expect(outcome).toEqual({ type: "taken", other: "dash" })
    expect(bindings.actionOf(second)).toBe("attack")
  })

  it("leaves nobody without a key", () => {
    const [jump] = bindings.of("jump", "pad")
    const before = all(bindings)
    const free = bindings.of("attack", "pad").length
    expect(bindings.set("attack", "pad", free, jump)).toEqual({
      type: "last",
      other: "jump",
    })
    expect(bindings.clear("jump", "pad", 0)).toEqual({
      type: "last",
      other: "jump",
    })
    expect(all(bindings)).toEqual(before)
  })

  it("can be taken away where there are more", () => {
    const [first, second] = bindings.of("dash", "keys")
    bindings.clear("dash", "keys", 0)
    expect(bindings.of("dash", "keys")[0]).toBe(second)
    expect(bindings.actionOf(first)).toBeUndefined()
  })

  it("changes places within one action", () => {
    const [first, second] = bindings.of("jump", "keys")
    bindings.set("jump", "keys", 0, second)
    expect(bindings.of("jump", "keys").slice(0, 2)).toEqual([second, first])
    const before = all(bindings).length
    bindings.set("left", "keys", 2, bindings.of("left", "keys")[0])
    expect(all(bindings).length).toBe(before)
  })

  it.each([
    ["keys", "Escape"],
    ["keys", "Enter"],
    ["keys", "F5"],
    ["keys", "MetaLeft"],
    ["keys", "Pad3"],
    ["pad", "Pad9"],
    ["pad", "KeyA"],
  ] as const)("can't be set for %s to %s", (kind, code) => {
    expect(bindings.set("jump", kind, 0, code)).toEqual({ type: "reserved" })
    expect(bindings.isFirst).toBe(true)
  })

  it("is as it was at the start after one step", () => {
    const first = all(bindings)
    bindings.set("jump", "keys", 0, "KeyQ")
    bindings.set("dash", "pad", 0, "Pad4")
    expect(bindings.isFirst).toBe(false)
    bindings.reset()
    expect(all(bindings)).toEqual(first)
    expect(createBindings(storage).isFirst).toBe(true)
  })

  it("begins anew if what was kept makes no sense", () => {
    for (const text of [
      "{",
      "7",
      '{"jump":{"keys":[],"pad":["Pad0"]}}',
      '{"jump":{"keys":["KeyX"],"pad":["Pad0"]}}',
      '{"jump":{"keys":["Escape"],"pad":["Pad0"]}}',
      '{"jump":{"keys":"KeyQ"}}',
    ]) {
      const { isFirst } = createBindings(fakeStorage({ bindings: text }))
      expect(isFirst).toBe(true)
    }
  })
})
