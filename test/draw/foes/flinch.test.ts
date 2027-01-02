import { expect, test } from "vitest"
import { feel, recoil, winces } from "@/src/draw/foes/flinch"
import { createFoe } from "@/src/sim/stepFoes"

const struck = (mood: "idle" | "windup", part: number) => {
  const foe = createFoe("moonbob", 1, 0, 0)
  foe.mood = mood
  feel(foe)
  foe.health -= foe.health * part
  return { foe, hurt: feel(foe) }
}

test("who is struck winces, is thrown back, and is itself again after that", () => {
  const { foe, hurt } = struck("idle", 0.2)
  expect(winces(foe)).toBe("shut")
  expect(recoil(foe, hurt)).toBeGreaterThan(0)
  for (let step = 0; step < 60; step += 1) feel(foe)
  expect(winces(foe)).toBeUndefined()
  expect(recoil(foe, feel(foe))).toBe(0)
})

test("a tickle is nothing to it", () => {
  const { foe, hurt } = struck("idle", 0.01)
  expect(winces(foe)).toBeUndefined()
  expect(recoil(foe, hurt)).toBe(0)
})

test("the face of an attack stays as it is", () => {
  expect(winces(struck("windup", 0.2).foe)).toBeUndefined()
})
