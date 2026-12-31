import { describe, expect, it } from "vitest"
import { swingPhase } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "@/test/sim/play"
import { apart, HALL, lostBy, wield } from "./wield"

const isFree = ({ hero }: Run) => hero.move === "free"

/** Holds the key for so long, and lets go. */
const heldFor = (steps: number, ahead = 40) => {
  const run = wield("clapper", HALL)
  const foe = apart(run, 40)
  if (ahead < 0) foe.x = run.hero.x + ahead - foe.width / 2
  const events = play(run, { attack: true }, steps)
  const early = lostBy(run)
  events.push(...playUntil(run, isFree))
  return { early, lost: lostBy(run), events }
}
const { chargeSteps, windup } = wield("clapper", HALL).stats
const FULL = windup + chargeSteps + 5

describe("the bell clapper", () => {
  it("is held back for as long as the key is held", () => {
    const run = wield("clapper", HALL)
    play(run, { attack: true }, 3 * FULL)
    expect(swingPhase(run.hero, run.stats)).toBe("windup")
    play(run, {}, 1)
    expect(swingPhase(run.hero, run.stats)).toBe("active")
  })

  it("hits harder the longer it was held, up to a point", () => {
    const [tap, half, full, longer] = [
      heldFor(1),
      heldFor(windup + chargeSteps / 2),
      heldFor(FULL),
      heldFor(2 * FULL),
    ]
    expect(tap.early + half.early + full.early).toBe(0)
    expect(tap.lost).toBeGreaterThan(0)
    expect(half.lost).toBeGreaterThan(tap.lost)
    expect(full.lost).toBeGreaterThan(half.lost)
    expect(longer.lost).toBe(full.lost)
  })

  it("tells once when it is ready", () => {
    const ready = ({ events }: ReturnType<typeof heldFor>) =>
      events.filter(({ type }) => type === "charged").length
    expect(ready(heldFor(1))).toBe(0)
    expect(ready(heldFor(2 * FULL))).toBe(1)
  })

  it("tolls when it comes down with all its strength", () => {
    const tolls = ({ events }: ReturnType<typeof heldFor>) =>
      events.filter(({ type }) => type === "toll").length
    expect(tolls(heldFor(FULL - 20))).toBe(0)
    expect(tolls(heldFor(FULL))).toBe(1)
  })

  it("rings out behind as well when it was held for long enough", () => {
    expect(heldFor(1, -40).lost).toBe(0)
    const { lost, events } = heldFor(FULL, -40)
    expect(lost).toBeGreaterThan(0)
    // It throws away from the hero, to that side too.
    const [hit] = events.filter(({ type }) => type === "foeHit")
    expect(hit).toMatchObject({ direction: -1 })
  })

  it("loses all of it when the hero is hit", () => {
    const run = wield("clapper", HALL)
    const foe = apart(run, 40)
    play(run, { attack: true }, FULL)
    run.hero.safeSteps = 0
    foe.x = run.hero.x
    play(run, { attack: true }, 1)
    expect(run.hero.move).toBe("hurt")
    run.hero.safeSteps = 10_000
    playUntil(run, isFree)
    apart(run, 40)
    play(run, { attack: true }, 1)
    playUntil(run, isFree)
    expect(lostBy(run)).toBe(heldFor(1).lost)
  })
})
