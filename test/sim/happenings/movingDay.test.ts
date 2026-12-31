import { describe, expect, it } from "vitest"
import { playUntil } from "../play"
import {
  actorOf,
  cameOf,
  hasGift,
  strikeAt,
  untilOver,
  untilPart,
  walkTo,
  witness,
} from "./stage"

describe("the furniture that moves out", () => {
  it("leaves the stool with whoever stands by it, for one more jump", () => {
    const { run, scene } = witness("movingDay")
    const { airJumps } = run.stats
    untilPart(run, "alone")
    walkTo(run, actorOf(scene, "stool").x)
    untilOver(run)
    expect(hasGift(run, "stool")).toBe(true)
    expect(run.stats.airJumps).toBe(airJumps + 1)
  })

  it("takes the stool along if nobody does", () => {
    const { run } = witness("movingDay")
    untilOver(run)
    expect(cameOf(run, "movingDay")).toBe("lost")
    expect(hasGift(run, "stool")).toBe(false)
  })

  it("can be robbed, and then all of it runs", () => {
    const { run, scene } = witness("movingDay")
    playUntil(run, ({ hero }) =>
      scene.actors.some(({ x }) => Math.abs(x - hero.x) < 260),
    )
    const [first] = scene.actors.toSorted(
      (a, b) => Math.abs(a.x - run.hero.x) - Math.abs(b.x - run.hero.x),
    )
    strikeAt(run, first.x)
    untilOver(run)
    expect(cameOf(run, "movingDay")).toBe("robbed")
    playUntil(run, ({ gold }) => gold > 0, { right: true })
    expect(hasGift(run, "stool")).toBe(false)
  })
})
