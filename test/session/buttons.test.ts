// @vitest-environment jsdom
import { expect, it } from "vitest"
import { createBindings } from "@/src/session/bindings"
import { createButtons } from "@/src/session/buttons"
import { createKeyNames } from "@/src/session/keyNames"
import type { Pad } from "@/src/session/pads"
import { fakeStorage } from "./fakeStorage"

const setup = (gamepads: () => readonly (Pad | null)[] = () => []) => {
  const storage = fakeStorage()
  const bindings = createBindings(storage)
  const names = createKeyNames(storage)
  return { bindings, ...createButtons({ bindings, names, gamepads }) }
}

const key = (type: "keydown" | "keyup", code: string) =>
  window.dispatchEvent(new KeyboardEvent(type, { code }))
const padWith = (...pressed: number[]): Pad => ({
  axes: [],
  buttons: Array.from({ length: 16 }, (_, i) => ({
    pressed: pressed.includes(i),
  })),
})
let { read, press, device, bindings } = setup()
beforeEach(() => {
  window.dispatchEvent(new Event("blur"))
  ;({ read, press, device, bindings } = setup())
})

it("holds a button for as long as its key is down", () => {
  key("keydown", "ArrowRight")
  expect(read().right).toBe(true)
  expect(read().right).toBe(true)
  key("keyup", "ArrowRight")
  expect(read().right).toBe(false)
})

it("doesn't miss a key that was tapped between two steps", () => {
  key("keydown", "Space")
  key("keyup", "Space")
  expect(read().jump).toBe(true)
  expect(read().jump).toBe(false)
})

it("lets go of everything when the window loses its focus", () => {
  key("keydown", "ArrowLeft")
  read()
  window.dispatchEvent(new Event("blur"))
  expect(read().left).toBe(false)
})

it("lets go of what was held with Cmd, as a Mac doesn't say when it is", () => {
  key("keydown", "ArrowLeft")
  key("keydown", "MetaLeft")
  // ArrowLeft goes up here, and nobody hears of it.
  key("keyup", "MetaLeft")
  read()
  expect(read().left).toBe(false)
})

it("loses no press when a key is mashed faster than the game goes", () => {
  key("keydown", "Space")
  expect(read().jump).toBe(true)
  key("keyup", "Space")
  key("keydown", "Space")
  key("keyup", "Space")
  expect([read(), read(), read(), read()].map(({ jump }) => jump)).toEqual([
    false,
    true,
    false,
    false,
  ])
})

it("doesn't hold one button back for the sake of another", () => {
  key("keydown", "Space")
  key("keyup", "Space")
  key("keydown", "KeyX")
  expect(read()).toMatchObject({ jump: true, attack: true })
  expect(read()).toMatchObject({ jump: false, attack: true })
  key("keyup", "KeyX")
})

it("reads a gamepad's stick and buttons", () => {
  const pads = setup(() => [null, { ...padWith(0), axes: [-1, 0] }])
  expect(pads.read()).toMatchObject({ left: true, right: false, jump: true })
})

it("takes a click for a button that was tapped", () => {
  press("confirm")
  expect(read().confirm).toBe(true)
  expect(read().confirm).toBe(false)
})

it("goes by the keys that were set", () => {
  bindings.set("jump", "keys", 0, "KeyQ")
  key("keydown", "KeyQ")
  expect(read().jump).toBe(true)
  expect(device().marks.jump).toBe("Q")
  key("keyup", "KeyQ")
  key("keydown", "Space")
  expect(read().jump).toBe(false)
})

it("can always be led through the pages, whatever is set", () => {
  bindings.set("jump", "keys", 0, "ArrowUp")
  bindings.set("dash", "keys", 0, "KeyW")
  key("keydown", "ArrowUp")
  expect(read(true)).toMatchObject({ up: true, jump: false })
  key("keyup", "ArrowUp")
  key("keydown", "Escape")
  key("keydown", "Enter")
  for (const isOnPage of [true, false]) {
    read(isOnPage)
    window.dispatchEvent(new Event("blur"))
    key("keydown", "Escape")
    key("keydown", "Enter")
    expect(read(isOnPage)).toMatchObject({ pause: true, confirm: true })
  }
})

it("doesn't take what led off a page for something in the run", () => {
  let pad = padWith()
  const pads = setup(() => [pad])
  pads.read(true)
  pad = padWith(0)
  expect(pads.read(true).confirm).toBe(true)
  key("keydown", "Space")
  key("keydown", "ArrowRight")
  pads.read(true)
  expect(pads.read(false)).toMatchObject({ jump: false, right: true })
  pad = padWith()
  key("keyup", "Space")
  pads.read(false)
  pad = padWith(0)
  expect(pads.read(false).jump).toBe(true)
})

it("knows whether keys or a gamepad were used last", () => {
  let here: (Pad | null)[] = [padWith(0)]
  const pads = setup(() => here)
  expect(pads.device().kind).toBe("keys")
  pads.read()
  expect(pads.device()).toMatchObject({ kind: "pad", marks: { jump: "Pad0" } })
  expect(pads.pad()).toBe(here[0])
  // It is still held, but the keys are used now.
  key("keydown", "ArrowRight")
  pads.read()
  expect(pads.device().kind).toBe("keys")
  expect(pads.device()).toBe(pads.device())

  // A worn stick doesn't take over.
  here = [{ ...padWith(), axes: [0.2, 0.1] }]
  pads.read()
  expect(pads.device().kind).toBe("keys")
  here = [padWith(2)]
  pads.read()
  expect(pads.device().kind).toBe("pad")
})

it("goes back to the keys when the gamepad is pulled out", () => {
  let here: (Pad | null)[] = [{ ...padWith(0), axes: [1, 0] }]
  const pads = setup(() => here)
  expect(pads.read().right).toBe(true)
  here = [null]
  expect(pads.read()).toMatchObject({ right: false, jump: false })
  expect(pads.device().kind).toBe("keys")
  expect(pads.pad()).toBe(null)
  here = [padWith(3)]
  pads.read()
  expect(pads.device().kind).toBe("pad")
})

it("lets a page hear which key is pressed, and the game doesn't", () => {
  let pad = padWith()
  const heard: string[] = []
  const pads = setup(() => [pad])
  pads.setListener((code) => heard.push(code))
  key("keydown", "KeyX")
  pad = padWith(2)
  expect(pads.read()).toMatchObject({ attack: false })
  pads.setListener(null)
  expect(pads.read()).toMatchObject({ attack: false })
  expect(heard).toEqual(["KeyX", "Pad2"])
})

it("has keys and shoulder buttons for the spell that was found", () => {
  for (const code of ["KeyF", "KeyO"]) {
    key("keydown", code)
    expect(read()).toMatchObject({ conjure: true, spell: false })
    key("keyup", code)
    expect(read().conjure).toBe(false)
  }
  for (const shoulder of [4, 6]) {
    expect(setup(() => [padWith(shoulder)]).read().conjure).toBe(true)
  }
})
