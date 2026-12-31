import { describe, expect, it } from "vitest"
import { BAIT, BAR, CREAK_STEPS } from "@/src/sim/furniture/mouseTrap"
import { strikeFurniture } from "@/src/sim/stepFurniture"
import { play, playUntil } from "../play"
import { pieceOf, roomWith, strikeAt } from "./roomWith"

const loft = (rows = {}) => roomWith("mouseTrap", { 16: "1", ...rows }, 18)
const isDown = (run: ReturnType<typeof loft>) => () =>
  pieceOf(run).state === "lies"

describe("the mousetrap", () => {
  it("creaks for a while when its bait is touched, and only then snaps", () => {
    const run = loft()
    Object.assign(run.hero, { x: 100, y: 17 * 60 })
    strikeAt(run)
    play(run, {}, CREAK_STEPS - 2)
    expect(pieceOf(run).state).toBe("creaks")
    playUntil(run, isDown(run))
  })

  it("is sprung by a blow to the bait, which lies beside its spring", () => {
    const run = loft()
    const { x, y } = pieceOf(run)
    const [left, right] = [x + BAIT - 20, x + BAIT + 20]
    strikeFurniture(run, { left, right, top: y - 60, bottom: y }, [])
    expect(pieceOf(run).state).toBe("creaks")
  })

  it("leaves time to run clear of it from the bait", () => {
    const run = loft()
    const { x, y } = pieceOf(run)
    Object.assign(run.hero, { x, y, isGrounded: true })
    strikeAt(run)
    playUntil(run, isDown(run), { right: true })
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("hits a hero that stays, and foes much harder, in the air too", () => {
    const run = loft({ 12: "b" })
    const { x, y } = pieceOf(run)
    const [biter] = run.rooms[run.at].foes
    const { health } = biter
    strikeAt(run)
    const events = playUntil(run, () => {
      Object.assign(run.hero, { x: x + BAR / 2, y, vx: 0 })
      if (pieceOf(run).state !== "lies")
        Object.assign(biter, { x, y: y - BAR / 2, vx: 0, vy: 0 })
      return pieceOf(run).state === "lies"
    })
    const lost = run.stats.health - run.hero.health
    expect(lost).toBeGreaterThan(0)
    const hit = events.find(({ type }) => type === "foeHit")
    expect(hit?.type === "foeHit" ? hit.damage : 0).toBeGreaterThan(lost)
    expect(biter.health).toBeLessThan(health)
  })

  it("doesn't reach further than its bar is long", () => {
    const run = loft()
    const { x, y } = pieceOf(run)
    Object.assign(run.hero, { x: x + BAR + 60, y, isGrounded: true })
    strikeAt(run)
    playUntil(run, isDown(run))
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("is wound up again after a while, and harms nobody as it is", () => {
    const run = loft()
    Object.assign(run.hero, { x: 100, y: 17 * 60 })
    strikeAt(run)
    playUntil(run, isDown(run))
    const { x, y } = pieceOf(run)
    Object.assign(run.hero, { x: x + BAR / 2, y, vx: 0, isGrounded: true })
    playUntil(run, () => pieceOf(run).state === "")
    expect(run.hero.health).toBe(run.stats.health)
  })
})
