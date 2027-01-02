import { describe, expect, it } from "vitest"
import type { FoeName } from "@/src/sim/foes"
import { foresee } from "@/src/sim/foresee"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { alone, atTrick, foesOf, put, putLord } from "./arena"

/* What the miller sees in his flour of champions, and of two together. */

const isSame = (run: Run, look: () => unknown) => {
  const before = JSON.stringify(run)
  look()
  expect(JSON.stringify(run)).toBe(before)
}

describe("the trick of a champion", () => {
  it.each<FoeName>(["sloshpot", "buttress", "leaflet", "puddlewick"])(
    "of the kind %s is foreseen, and nothing comes of that",
    (kind) => {
      const run = alone("miller")
      const lord = atTrick(putLord(run, kind, 5))
      isSame(run, () => expect(foresee(run, lord).length).toBeGreaterThan(0))
    },
  )

  it("shows where the ball will bounce", () => {
    const run = alone("miller")
    const lord = atTrick(putLord(run, "sloshpot", 5))
    lord.facing = -1
    const omens = foresee(run, lord)
    playUntil(run, () => run.shots.length > 0)
    play(run, {}, 20)
    const [ball] = run.shots
    const isNear = omens.some(
      ({ x, y }) => Math.hypot(x - ball.x, y - ball.y) < 30,
    )
    expect(isNear).toBe(true)
  })
})

describe("two that charge together", () => {
  it("are foreseen, each where it goes, and nothing comes of that", () => {
    const run = alone("miller")
    const [lead, mate] = [
      put(run, "candleback", 6),
      put(run, "candleback", -6),
    ].map((foe, i) => Object.assign(foe, { facing: i ? 1 : -1, moodSteps: 25 }))
    run.pairRest = 0
    playUntil(run, () => lead.mood === "windup" && !!lead.bond)
    let omens: ReturnType<typeof foresee>[] = []
    isSame(run, () => {
      omens = [lead, mate].map((foe) => foresee(run, foe))
    })
    playUntil(run, () => lead.mood === "strike")
    play(run, {}, 8)
    expect(foesOf(run)).toHaveLength(2)
    for (const [i, foe] of [lead, mate].entries()) {
      const isNear = omens[i].some(
        ({ of, x, y }) => of === 0 && Math.hypot(x - foe.x, y - foe.y) < 15,
      )
      expect(isNear).toBe(true)
    }
  })
})
