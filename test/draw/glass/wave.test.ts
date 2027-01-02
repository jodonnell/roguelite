import { expect, it } from "vitest"
import { createWave } from "@/src/draw/glass/wave"

const LONG_ENOUGH = 1000
const LARGEST_ROOM = 6000

it("waits for the light at the window, and is darker meanwhile", () => {
  const wave = createWave()
  wave.begin(false)
  expect(wave.dip()).toBe(1)
  wave.hold()
  for (let i = 0; i < LONG_ENOUGH; i += 1) wave.step()
  expect(wave.keepsDusk()).toBe(true)
  expect(wave.dip()).toBeLessThan(1)
})

it("runs through the largest room before the dusk may come back", () => {
  const wave = createWave()
  wave.begin(false)
  wave.hold()
  wave.start(300, 200, 1)
  let far = -Infinity
  for (let i = 0; i < LONG_ENOUGH && wave.keepsDusk(); i += 1) {
    const [x, y, now] = wave.at()
    expect([x, y]).toEqual([300, 200])
    expect(now).toBeGreaterThan(far)
    far = now
    wave.step()
  }
  expect(far).toBeGreaterThan(LARGEST_ROOM)
  expect(wave.isOver()).toBe(true)
  expect(wave.dip()).toBe(1)
})

it("doesn't run in a room that was won before", () => {
  const wave = createWave()
  wave.begin(true)
  wave.step()
  expect(wave.isOver()).toBe(true)
  expect(wave.keepsDusk()).toBe(false)
})
