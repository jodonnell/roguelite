import { expect, it } from "vitest"
import { createMouse, WAKING_WAY } from "@/src/session/mouse"

it("sleeps on a page that comes, until it has really moved", () => {
  const mouse = createMouse()
  mouse.moveTo(100, 100)
  mouse.sleep()
  expect(mouse.isAwake()).toBe(false)
  mouse.moveTo(100 + WAKING_WAY / 2, 100)
  expect(mouse.isAwake()).toBe(false)
  mouse.moveTo(100 + WAKING_WAY, 100)
  expect(mouse.isAwake()).toBe(true)
  // Going back doesn't put it to sleep.
  mouse.moveTo(100, 100)
  expect(mouse.isAwake()).toBe(true)
})

it("isn't woken by trembling where it is", () => {
  const mouse = createMouse()
  mouse.moveTo(100, 100)
  mouse.sleep()
  for (let i = 0; i < 50; i += 1) mouse.moveTo(100 + (i % 2), 100)
  expect(mouse.isAwake()).toBe(false)
})

it("measures from where it is first seen, if it never moved before", () => {
  const mouse = createMouse()
  mouse.sleep()
  mouse.moveTo(700, 300)
  expect(mouse.isAwake()).toBe(false)
  mouse.moveTo(700, 300 + WAKING_WAY)
  expect(mouse.isAwake()).toBe(true)
})
