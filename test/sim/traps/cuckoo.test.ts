import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { hitTraps } from "@/src/sim/stepTraps"
import { MIDNIGHT } from "@/src/sim/traps/cuckoo"
import { farOf, middleOf } from "@/src/sim/traps/trap"
import { play, playUntil } from "../play"
import { FLOOR, hallWith, isHurt, putFoe, putHero, trapIn } from "./stage"
import { PLANS } from "./plans"

const start = () => {
  const { run, trap } = hallWith(PLANS.cuckoo)
  const x = middleOf(trap.box)
  putHero(run, x)
  return { run, x }
}
const jump = (run: Run) => {
  play(run, { jump: true }, 4)
  playUntil(run, ({ hero }) => hero.isGrounded)
  play(run, {}, 2)
}
const isIdle = (run: Run) => trapIn(run).mood === "idle"

describe("the cuckoo", () => {
  it("counts jumps, and nothing else", () => {
    const { run } = start()
    play(run, { left: true }, 60)
    play(run, { attack: true }, 60)
    expect(trapIn(run).count).toBe(0)
    jump(run)
    expect(trapIn(run).count).toBe(1)
  })

  it("sweeps the floor where the last of them began", () => {
    const { run } = start()
    for (let i = 1; i < MIDNIGHT; i += 1) jump(run)
    play(run, {}, 300)
    expect(isIdle(run)).toBe(true)
    jump(run)
    expect(isIdle(run)).toBe(false)
    playUntil(run, isHurt)
  })

  it("spares who has jumped onto a higher floor by then, but not the foes below", () => {
    const { run, x } = start()
    const { grid } = run.rooms[run.at]
    grid[FLOOR - 3].fill("platform", 10, 20)
    const foe = putFoe(run, x + 4 * CELL)
    const { health } = foe
    for (let i = 1; i < MIDNIGHT; i += 1) {
      jump(run)
      putHero(run, x)
    }
    play(run, { jump: true }, 40)
    playUntil(run, ({ hero }) => hero.isGrounded)
    expect(run.hero.y).toBe((FLOOR - 3) * CELL)
    playUntil(run, () => foe.health < health)
    playUntil(run, isIdle)
    expect(isHurt(run)).toBe(false)
  })

  it("counts a blow on its weights as a jump", () => {
    const { run } = start()
    const { x, y } = farOf(trapIn(run))
    const box = { left: x - 5, right: x + 5, top: y - 5, bottom: y + 5 }
    hitTraps(run, box, { direction: 1, isPlunge: false, struck: [] })
    expect(trapIn(run).count).toBe(1)
  })
})
