import { beforeEach, expect, it } from "vitest"
import { createBindings } from "@/src/session/bindings"
import type { Note } from "@/src/session/menu"
import { createMenuListener } from "@/src/sound/menuCues"
import { fakeStorage } from "../session/fakeStorage"

const bindings = createBindings(fakeStorage())
let menu: { sinceChange: number; isListening: boolean; note: Note | null }
let listen: ReturnType<typeof createMenuListener>
beforeEach(() => {
  bindings.reset()
  menu = { sinceChange: 5, isListening: false, note: null }
  listen = createMenuListener(menu, bindings)
})
const typeAfter = (changes: Partial<typeof menu>) => {
  Object.assign(menu, { sinceChange: 0, note: null }, changes)
  return listen(false)?.type
}

it("hears nothing of the menu while nothing changes in it", () => {
  expect(listen(false)).toBeNull()
})

it("tells a row that is chosen from a key that is waited for, and set", () => {
  expect(typeAfter({})).toBe("chose")
  expect(typeAfter({ isListening: true })).toBe("waitsForKey")
  bindings.set("jump", "keys", 0, "KeyP")
  expect(typeAfter({ isListening: false })).toBe("keySet")
})

it("hears no key set when it was given up", () => {
  typeAfter({ isListening: true })
  expect(typeAfter({ isListening: false })).toBe("chose")
})

it("hears that a key can't be had, and that all is as it was", () => {
  typeAfter({ isListening: true })
  expect(typeAfter({ note: { type: "reserved" } })).toBe("keyRefused")
  expect(typeAfter({ note: { type: "reset" } })).toBe("keysReset")
})
