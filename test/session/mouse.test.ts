import { expect, it } from "vitest"
import { createMouse, TURNS_AFTER, WAKING_WAY } from "@/src/session/mouse"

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

it("turns a page that has nothing to choose once that was there for a while", () => {
  const mouse = createMouse()
  mouse.moveTo(100, 100)
  mouse.wait(TURNS_AFTER)
  mouse.sleep()
  // A click that was still meant for the page before does nothing.
  expect(mouse.canTurn()).toBe(false)
  mouse.wait(TURNS_AFTER)
  expect(mouse.canTurn()).toBe(true)
  // What lies under it still isn't pointed at.
  expect(mouse.isAwake()).toBe(false)
})
