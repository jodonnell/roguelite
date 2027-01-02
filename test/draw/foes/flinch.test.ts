import { expect, test } from "vitest"
import {
  flinchOf,
  LIMP,
  SLACK,
  SPRINGY,
  STIFF,
  winceOf,
} from "@/src/draw/foes/flinch"
import { createFoe } from "@/src/sim/stepFoes"

const NOW = 100
const ways = Object.entries({ LIMP, SPRINGY, STIFF, SLACK })
const noticing = ways.filter(([, takes]) => takes !== LIMP)

const struck = (
  takes = STIFF,
  part = 0.2,
  mood: "idle" | "windup" = "idle",
) => {
  const foe = createFoe("moonbob", 1, 0, 0)
  foe.mood = mood
  flinchOf(foe, NOW - 1, takes)
  foe.health -= foe.health * part
  return { foe, flinch: flinchOf(foe, NOW, takes) }
}

test.each(noticing)(
  "who is %s and struck winces, is thrown back, and is itself again",
  (_, takes) => {
    const { foe, flinch } = struck(takes)
    expect(winceOf(foe)).toBe("shut")
    expect(flinch?.much).toBeGreaterThan(0)
    expect(flinchOf(foe, NOW + takes.lasts, takes)).toBeNull()
    expect(winceOf(foe)).toBeUndefined()
  },
)

test("a tickle is nothing to it", () => {
  const { foe, flinch } = struck(STIFF, 0.01)
  expect(winceOf(foe)).toBeUndefined()
  expect(flinch).toBeNull()
})

test("less is seen of it in an attack, and the face of that stays as it is", () => {
  const { foe, flinch } = struck(STIFF, 0.2, "windup")
  expect(winceOf(foe)).toBeUndefined()
  expect(flinch?.much).toBeLessThan(struck().flinch?.much ?? 0)
})
