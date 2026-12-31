import { boxAround, findPlace, mustBeSeen } from "@/src/draw/sparks/place"
import { overlaps } from "@/src/sim/body"
import { foes, type FoeName } from "@/src/sim/foes"
import { createFoe } from "@/src/sim/stepFoes"
import { newRun } from "@/test/sim/play"

const SIZE = { width: 90, height: 60 }

describe("the place of a number", () => {
  it("is where it should be if nothing is in its way", () => {
    expect(findPlace({ x: 900, y: 500 }, SIZE, [])).toEqual({ x: 900, y: 500 })
  })

  it("stays in the picture", () => {
    const { left, top } = boxAround(findPlace({ x: 3, y: -40 }, SIZE, []), SIZE)
    expect(left).toBeGreaterThan(0)
    expect(top).toBeGreaterThan(0)
  })

  it("is clear of the others, however many come at once", () => {
    const busy: ReturnType<typeof boxAround>[] = []
    for (let i = 0; i < 6; i += 1) {
      const box = boxAround(findPlace({ x: 900, y: 700 }, SIZE, busy), SIZE)
      expect(busy.some((other) => overlaps(box, other))).toBe(false)
      busy.push(box)
    }
  })

  it.each(Object.keys(foes) as FoeName[])(
    "covers neither the hero nor a %s that winds up",
    (kind) => {
      const run = newRun()
      const { hero } = run
      const foe = createFoe(kind, 1, hero.x + 90, hero.y)
      foe.mood = "windup"
      run.rooms[run.at].foes = [foe]
      const busy = mustBeSeen(run)
      const over = { x: foe.x, y: foe.y - foe.height - 30 }
      const box = boxAround(findPlace(over, SIZE, busy), SIZE)
      expect(busy.some((other) => overlaps(box, other))).toBe(false)
    },
  )
})
