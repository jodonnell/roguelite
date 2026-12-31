import { describe, expect, it } from "vitest"
import { ARM, KEY_WIDTH } from "@/src/sim/furniture/typeKey"
import { play, playUntil } from "../play"
import { ledgeOf, pieceOf, roomWith, setOn } from "./roomWith"

const machine = (rows = {}) => roomWith("typeKey", { 10: "1", ...rows })
/** The key is left of the middle, so its letter flies to the right. */
const over = (run: ReturnType<typeof machine>) => ({
  x: pieceOf(run).homeX + ARM,
  y: pieceOf(run).homeY - ARM,
})

describe("a key of the typewriter", () => {
  it("goes down under whoever lands on it, and comes up again", () => {
    const run = machine()
    const { y } = ledgeOf(run)
    setOn(run, 0, 8)
    play(run, {}, 3)
    expect(ledgeOf(run).y).toBeGreaterThan(y)
    expect(run.hero.y).toBe(ledgeOf(run).y)
    playUntil(run, () => pieceOf(run).state === "")
    expect(ledgeOf(run).y).toBe(y)
  })

  it("throws its letter up, onto the foe that is there", () => {
    const run = machine({ 6: "......b" })
    const [foe] = run.rooms[run.at].foes
    const { health } = foe
    foe.heldSteps = 1e4
    foe.safeSteps = 0
    const { x, y } = over(run)
    Object.assign(foe, { x, y, vx: 0, vy: 0 })
    setOn(run, 0, 8)
    playUntil(run, () => foe.health < health, {}, 60)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("does nothing to who only stands beside it", () => {
    const run = machine({ 10: "1..c" })
    const [foe] = run.rooms[run.at].foes
    const { health } = foe
    foe.heldSteps = 1e4
    run.hero.x = pieceOf(run).homeX - KEY_WIDTH * 3
    play(run, {}, 120)
    expect(foe.health).toBe(health)
  })
})
