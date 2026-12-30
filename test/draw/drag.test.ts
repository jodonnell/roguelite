import { createDrag } from "@/src/draw/drag"

const DOWN = Math.PI / 2
const HANGING = [DOWN + 0.5, DOWN + 0.8, DOWN + 1.1]
const STILL = { ahead: 0, down: 0 }
const FAST = { ahead: 9, down: 0 }

const follow = (hanging?: readonly number[]) => {
  const drag = createDrag(hanging)
  const go = (speed: typeof STILL, steps: number) => {
    for (let i = 0; i < steps; i += 1) drag.step(speed)
    return drag.at(1)
  }
  return { drag, go }
}

describe("what is dragged along", () => {
  it("comes late, blows out behind, and hangs down again", () => {
    const { go } = follow(HANGING)
    const hanging = go(STILL, 60).bends[0]
    const atFirst = go(FAST, 1).bends[0]
    const later = go(FAST, 60).bends[0]
    // More of a turn is further out behind.
    expect(atFirst).toBeGreaterThan(hanging)
    expect(later).toBeGreaterThan(atFirst)
    expect(go(STILL, 90).bends[0]).toBeLessThan(later)
  })

  it("swings past its place when it is let go", () => {
    const { drag, go } = follow()
    drag.kick(8)
    const lifts = Array.from({ length: 40 }, () => go(STILL, 1).lift)
    expect(Math.max(...lifts)).toBeGreaterThan(1)
    expect(Math.min(...lifts)).toBeLessThan(0)
    expect(Math.abs(go(STILL, 60).lift)).toBeLessThan(0.1)
  })

  it("stays where it was when whoever drags it turns round", () => {
    const { drag, go } = follow(HANGING)
    const [before] = go(FAST, 30).bends
    drag.mirror()
    const [after] = drag.at(1).bends
    expect(Math.cos(after)).toBeCloseTo(-Math.cos(before))
    expect(Math.sin(after)).toBeCloseTo(Math.sin(before))
  })

  it("does not move between two steps that stand still", () => {
    const { drag, go } = follow(HANGING)
    go(FAST, 5)
    expect(drag.at(0)).not.toEqual(drag.at(1))
    drag.hold()
    expect(drag.at(0)).toEqual(drag.at(1))
  })
})
