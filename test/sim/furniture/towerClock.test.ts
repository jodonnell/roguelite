import { describe, expect, it } from "vitest"
import { TRICK } from "@/src/sim/champions/champion"
import { crown } from "@/src/sim/champions/crown"
import { setMood } from "@/src/sim/foes/foe"
import { hurtFoe } from "@/src/sim/hurt"
import { play, playUntil } from "../play"
import { HOURS } from "@/src/sim/furniture/towerClock"
import { ledgeOf, pieceOf, roomWith, setOn, strikeAt } from "./roomWith"

const tower = (rows = {}) => roomWith("towerClock", { 16: "1", ...rows }, 18)

/** Hits it until it is one short of twelve. */
const nearlyTwelve = (run: ReturnType<typeof tower>) => {
  for (let i = 1; i < HOURS; i += 1) {
    strikeAt(run)
    play(run, {}, 1)
  }
}

describe("the clock that runs on blows", () => {
  it("strikes when it was hit twelve times", () => {
    const run = tower()
    nearlyTwelve(run)
    expect(pieceOf(run).state).toBe("")
    strikeAt(run)
    playUntil(run, () => pieceOf(run).state === "strikes")
  })

  it("counts the blows that foes take too, and then makes them stand still", () => {
    const run = tower({ 15: "w" })
    const [foe] = run.rooms[run.at].foes
    foe.health = 1000
    run.hero.safeSteps = 10000
    play(run, {}, 2)
    nearlyTwelve(run)
    hurtFoe(run, foe, 1, 1)
    playUntil(run, () => pieceOf(run).state === "strikes", {}, 60)
    play(run, {}, 1)
    expect(foe.stunSteps).toBeGreaterThan(60)
  })

  it("breaks off no champion's trick", () => {
    const run = tower({ 15: "c" })
    const { foes } = run.rooms[run.at]
    const lord = crown(foes[0])
    foes[0] = lord
    nearlyTwelve(run)
    lord.attack = TRICK
    setMood(lord, "windup")
    strikeAt(run)
    expect(pieceOf(run).state).toBe("strikes")
    expect(lord.mood).toBe("windup")
    expect(lord.stunSteps).toBe(0)
  })

  it("lets its two weights change places then, with who stands on one", () => {
    const run = tower()
    const [left, right] = [ledgeOf(run, 0).y, ledgeOf(run, 1).y]
    expect(left).toBeGreaterThan(right)
    nearlyTwelve(run)
    setOn(run, 0)
    strikeAt(run)
    playUntil(run, () => pieceOf(run).state === "strikes")
    playUntil(run, () => pieceOf(run).state === "")
    expect(ledgeOf(run, 0).y).toBe(right)
    expect(ledgeOf(run, 1).y).toBe(left)
    expect(run.hero.y).toBe(right)
  })
})
