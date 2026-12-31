import { describe, expect, it } from "vitest"
import { doorstop } from "@/src/sim/furniture/doorstop"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "../play"

const porch = () =>
  runIn(
    `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............1............@..#
################################
`,
    { furniture: { 1: "doorstop" } },
  )

const dogOf = (run: Run) => run.rooms[run.at].pieces[0]
const headOf = (run: Run) => {
  const ledges = doorstop.ledges?.(dogOf(run), run) ?? []
  return ledges[ledges.length - 1]
}
/** Puts the hero before the doorbell, and has it ring. */
const ring = (run: Run) => {
  const [bell] = doorstop.boxes?.(dogOf(run), run) ?? []
  run.hero.x = bell.right + run.hero.width
  run.hero.facing = -1
  return playUntil(run, () => dogOf(run).state !== "", { attack: true }, 60)
}
/** Has the hero lie in wait on the dog's head. */
const mount = (run: Run) => {
  const { left, right, y } = headOf(run)
  Object.assign(run.hero, { x: (left + right) / 2, y, vx: 0, vy: 0 })
}

describe("the dog on the porch", () => {
  it("sleeps on, whoever walks over it", () => {
    const run = porch()
    const { y } = headOf(run)
    mount(run)
    play(run, {}, 200)
    expect(run.hero.y).toBe(y)
    expect(dogOf(run).state).toBe("")
  })

  it("lifts its head at the doorbell, with the hero on it", () => {
    const run = porch()
    const { y } = headOf(run)
    const events = ring(run)
    expect(events).toContainEqual(
      expect.objectContaining({ type: "furniture", what: "ring" }),
    )
    mount(run)
    playUntil(run, () => dogOf(run).state === "looks")
    expect(headOf(run).y).toBeLessThan(y)
    expect(run.hero.y).toBeCloseTo(headOf(run).y, 3)
  })

  it("leaves time to get on it before it looks up", () => {
    const run = porch()
    const { y } = headOf(run)
    ring(run)
    play(run, {}, 30)
    expect(headOf(run).y).toBe(y)
  })

  it("goes back to sleep, and can be woken again", () => {
    const run = porch()
    const { y } = headOf(run)
    ring(run)
    playUntil(run, () => dogOf(run).state === "")
    expect(headOf(run).y).toBeCloseTo(y, 3)
    ring(run)
    expect(dogOf(run).state).not.toBe("")
  })

  it("doesn't start again at a second ring while it is awake", () => {
    const run = porch()
    ring(run)
    playUntil(run, () => dogOf(run).state === "looks")
    const [bell] = doorstop.boxes?.(dogOf(run), run) ?? []
    run.hero.x = bell.right + run.hero.width
    play(run, { attack: true }, 30)
    expect(dogOf(run).state).toBe("looks")
  })
})
