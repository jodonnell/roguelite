import { dangersIn } from "@/src/draw/thorns/dangers"
import { thornsAround } from "@/src/draw/thorns/places"
import { THORN_LONG } from "@/src/draw/thorns/thorn"
import { type Box, boxOf } from "@/src/sim/body"
import { setMood } from "@/src/sim/foes/foe"
import { traps } from "@/src/sim/traps"
import { PLANS } from "@/test/sim/traps/plans"
import { hallWith, putFoe, until } from "@/test/sim/traps/stage"

const kinds = Object.keys(traps) as (keyof typeof traps)[]
const setup = () => {
  const { run } = hallWith(PLANS.toaster)
  run.rooms[run.at].traps = []
  return { run, foe: putFoe(run, 900) }
}

describe("what has thorns", () => {
  it("is a foe that warns, and one that strikes, but none that rests", () => {
    const { run, foe } = setup()
    expect(dangersIn(run)).toEqual([])
    setMood(foe, "windup")
    expect(dangersIn(run)).toMatchObject([{ by: foe, isComing: true }])
    setMood(foe, "strike")
    expect(dangersIn(run)).toMatchObject([
      { by: foe, isComing: false, boxes: [boxOf(foe)] },
    ])
    setMood(foe, "rest")
    expect(dangersIn(run)).toEqual([])
  })

  it("is no foe whose touch does nothing", () => {
    const { run, foe } = setup()
    setMood(foe, "strike")
    for (const why of ["dazedSteps", "heldSteps", "safeSteps"] as const) {
      foe[why] = 10
      expect(dangersIn(run)).toEqual([])
      foe[why] = 0
    }
    foe.isAsleep = true
    expect(dangersIn(run)).toEqual([])
  })

  it("follows a foe between two steps", () => {
    const { run, foe } = setup()
    setMood(foe, "strike")
    foe.wasX = foe.x - 20
    const [{ boxes }] = dangersIn(run, 0.5)
    expect(boxes[0].left).toBe(boxOf(foe).left - 10)
  })

  it.each(kinds)(
    "is the %s where it hurts the hero, and never asleep",
    (kind) => {
      const { run, trap } = hallWith(PLANS[kind])
      // Some are asked for by the hero, and it is enough here that they can be told.
      trap.mood = "windup"
      trap.moodSteps = 1
      for (const { by, isComing } of dangersIn(run)) {
        expect(by).toBe(trap)
        expect(isComing).toBe(true)
      }
      trap.isAsleep = true
      expect(dangersIn(run)).toEqual([])
    },
  )

  it("is the toast in the air", () => {
    const { run, trap } = hallWith(PLANS.toaster)
    // The hero stands on it, or nobody makes toast.
    run.hero.x = (trap.box.left + trap.box.right) / 2
    until(run, "strike")
    expect(dangersIn(run)).toMatchObject([{ isComing: false }])
  })
})

describe("the thorns", () => {
  const box: Box = { left: 100, right: 220, top: 50, bottom: 130 }

  it("stand on the edge of what hurts, and point away from it", () => {
    const [x, y] = [160, 90]
    for (const thorn of thornsAround([box])[0]) {
      expect(thorn.x).toBeGreaterThanOrEqual(box.left - 0.01)
      expect(thorn.x).toBeLessThanOrEqual(box.right + 0.01)
      expect(thorn.y).toBeGreaterThanOrEqual(box.top - 0.01)
      expect(thorn.y).toBeLessThanOrEqual(box.bottom + 0.01)
      const [right, down] = [Math.sin(thorn.angle), -Math.cos(thorn.angle)]
      const out = (thorn.x - x) * right + (thorn.y - y) * down
      expect(out).toBeGreaterThan(0)
    }
  })

  it("show no more than a little that isn't hit", () => {
    expect(THORN_LONG).toBeLessThanOrEqual(22)
  })

  it("are enough to be seen around the smallest thing", () => {
    const small = { left: 0, right: 14, top: 0, bottom: 14 }
    expect(thornsAround([small])[0].length).toBeGreaterThanOrEqual(6)
  })

  it("stand on top of a row of flames, and not between them", () => {
    const row = [0, 60, 120].map((left) => ({
      left,
      right: left + 40,
      top: 0,
      bottom: 40,
    }))
    const places = thornsAround(row)
    for (const own of places) expect(own.some(({ y }) => y === 0)).toBe(true)
    // There is a gap, but no thorn reaches across it.
    const isSideways = places[1].some(({ y }) => y > 10 && y < 30)
    expect(isSideways).toBe(false)
  })

  it("don't stand between two parts of one thing", () => {
    const next = { ...box, left: 200, right: 320 }
    const inside = thornsAround([box, next])
      .flat()
      .filter(({ x, y }) => x > 200 && x < 220 && y > 60 && y < 120)
    expect(inside).toEqual([])
  })
})
