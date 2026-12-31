import { describe, expect, it } from "vitest"
import { BONES } from "@/src/sim/furniture/whaleTail"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { ledgeOf, pieceOf, roomWith, setOn, strikeAt } from "./roomWith"

const attic = (more = "") =>
  roomWith("whaleTail", { 9: "1..............", 14: `${more}....` }, 16)
const topsOf = (run: Run) =>
  Array.from({ length: BONES }, (_, bone) => ledgeOf(run, bone).y)

describe("the whale's tail", () => {
  it("is level until its rope is cut, creaks, and comes down", () => {
    const run = attic()
    const before = topsOf(run)
    expect(new Set(before).size).toBe(1)
    strikeAt(run)
    play(run, {}, 10)
    expect(topsOf(run)).toEqual(before)
    playUntil(run, () => pieceOf(run).state === "lies")
    const tops = topsOf(run)
    for (let bone = 1; bone < BONES; bone += 1) {
      const step = tops[bone] - tops[bone - 1]
      expect(step).toBeGreaterThan(0)
      expect(step).toBeLessThan(120)
    }
  })

  it("holds the hero on each bone, also when it lies", () => {
    const run = attic()
    pieceOf(run).state = "lies"
    pieceOf(run).turn = 0.5
    for (let bone = 0; bone < BONES; bone += 1) {
      setOn(run, bone)
      expect(run.hero.isGrounded).toBe(true)
    }
  })

  it("hurts a foe that is under its end", () => {
    const run = attic("c")
    const [foe] = run.rooms[run.at].foes
    const { health } = foe
    strikeAt(run)
    playUntil(run, () => {
      const { left, right } = ledgeOf(run, BONES - 1)
      foe.x = (left + right) / 2
      foe.vx = 0
      if (ledgeOf(run, BONES - 1).y > foe.y - foe.height) return true
      return pieceOf(run).state === "lies"
    })
    play(run, {}, 5)
    expect(foe.health).toBeLessThan(health)
  })
})
