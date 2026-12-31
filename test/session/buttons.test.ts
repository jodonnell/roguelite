// @vitest-environment jsdom
import { expect, it } from "vitest"
import { createButtons } from "@/src/session/buttons"

const key = (type: "keydown" | "keyup", code: string) =>
  window.dispatchEvent(new KeyboardEvent(type, { code }))
const read = createButtons({ gamepads: () => [] })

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

it("reads a gamepad's stick and buttons", () => {
  const pad = {
    axes: [-1, 0],
    buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: i === 0 })),
  }
  const readPad = createButtons({ gamepads: () => [null, pad] })
  expect(readPad()).toMatchObject({ left: true, right: false, jump: true })
})
