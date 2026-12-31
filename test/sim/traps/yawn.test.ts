import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { hitTraps } from "@/src/sim/stepTraps"
import { farOf, middleOf } from "@/src/sim/traps/trap"
import { play, playUntil } from "../play"
import { hallWith, isHurt, putFoe, putHero, trapIn } from "./stage"
import { PLANS } from "./plans"

const start = () => {
  const { run, trap } = hallWith(PLANS.yawn)
  play(run, {}, 60)
  return { run, box: trap.box }
}
const isIdle = (run: Run) => trapIn(run).mood === "idle"

describe("the yawn", () => {
  it("sleeps until somebody treads on it", () => {
    const { run, box } = start()
    play(run, {}, 300)
    expect(isIdle(run)).toBe(true)
    putHero(run, middleOf(box))
    playUntil(run, isHurt)
  })

  it("goes from one to the next, both ways", () => {
    const { run, box } = start()
    const feet = [0.1, 0.5, 0.9].map((part) =>
      putFoe(run, box.left + part * (box.right - box.left)),
    )
    const fell: number[] = []
    putHero(run, box.left + CELL)
    play(run, { left: true }, 40)
    const healthy = feet.map(({ health }) => health)
    playUntil(run, () => {
      feet.forEach(({ health }, i) => {
        if (health < healthy[i] && !fell.includes(i)) fell.push(i)
      })
      return fell.length === feet.length
    })
    expect(fell).toEqual([0, 1, 2])
  })

  it("can be jumped by who stays where it is", () => {
    const { run, box } = start()
    putHero(run, middleOf(box))
    playUntil(run, () => trapIn(run).mood === "windup")
    // Its own is about to snap.
    playUntil(run, () => trapIn(run).count > 36)
    play(run, { jump: true }, 30)
    playUntil(run, isIdle)
    expect(isHurt(run)).toBe(false)
  })

  it("begins at the end where its alarm clock is struck", () => {
    const { run } = start()
    const { x, y } = farOf(trapIn(run))
    const box = { left: x - 5, right: x + 5, top: y - 5, bottom: y + 5 }
    hitTraps(run, box, { direction: 1, isPlunge: false, struck: [] })
    expect(trapIn(run)).toMatchObject({ mood: "windup", goal: 6 })
  })
})
