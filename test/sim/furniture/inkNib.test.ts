import { describe, expect, it } from "vitest"
import { play, playUntil } from "../play"
import { pieceOf, roomWith, strikeAt } from "./roomWith"

const drip = (rows = {}) => {
  const run = roomWith("inkNib", { 2: "1", ...rows }, 14)
  Object.assign(run.hero, { x: 100, y: 13 * 60, isGrounded: true })
  return run
}

describe("the nib", () => {
  it("lets a drop swell before each falls", () => {
    const run = drip()
    const states: string[] = []
    for (let i = 0; i < 700; i += 1) {
      play(run, {}, 1)
      const { state } = pieceOf(run)
      if (states.at(-1) !== state) states.push(state)
    }
    const falls = states.indexOf("falls")
    expect(states[falls - 1]).toBe("swells")
    expect(states.lastIndexOf("falls")).toBeGreaterThan(falls)
  })

  it("has a drop hit what is under it, foe or hero, and foes harder", () => {
    const run = drip({ 12: "c" })
    const [foe] = run.rooms[run.at].foes
    const { x } = pieceOf(run)
    const { health } = foe
    const events = playUntil(
      run,
      () => {
        Object.assign(foe, { x, vx: 0 })
        return foe.health < health
      },
      {},
      900,
    )
    const hit = events.find(({ type }) => type === "foeHit")
    const alone = drip()
    playUntil(
      alone,
      () => {
        alone.hero.x = x
        return alone.hero.health < alone.stats.health
      },
      {},
      900,
    )
    const lost = alone.stats.health - alone.hero.health
    expect(hit?.type === "foeHit" ? hit.damage : 0).toBeGreaterThan(lost)
  })

  it("lets one go at once when it is struck", () => {
    const run = drip()
    strikeAt(run)
    expect(pieceOf(run).state).toBe("swells")
    const quick = () => {
      let steps = 0
      while (pieceOf(run).state === "swells") {
        play(run, {}, 1)
        steps += 1
      }
      return steps
    }
    const struck = quick()
    playUntil(run, () => pieceOf(run).state === "swells")
    expect(struck).toBeLessThan(quick())
  })
})
