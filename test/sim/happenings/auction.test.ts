import { describe, expect, it } from "vitest"
import { happeningOf } from "@/src/sim/happenings"
import type { Scene } from "@/src/sim/happenings/happening"
import type { Run } from "@/src/sim/state"
import { play } from "../play"
import {
  actorOf,
  cameOf,
  hall,
  jump,
  strikeAt,
  untilOver,
  untilPart,
  witness,
} from "./stage"

/** Bids whenever somebody else has, as long as it is no more than this. */
const bidUpTo = (run: Run, scene: Scene, most: number) => {
  untilPart(run, "bids")
  while (scene.part === "bids") {
    const { isHero, price } = scene.counts
    if (!isHero && price < most) jump(run)
    play(run, {}, 5)
  }
}

describe("the auction", () => {
  it("sells to whoever jumps last, for what was said", () => {
    const { run, scene } = witness("auction", { gold: 200 })
    bidUpTo(run, scene, Infinity)
    untilOver(run)
    expect(cameOf(run, "auction")).toBe("bought")
    expect(run.finds.has).toHaveLength(1)
    expect(run.gold).toBe(200 - scene.counts.price)
  })

  it("costs nothing if one stays on the ground", () => {
    const { run } = witness("auction", { gold: 200 })
    untilOver(run)
    expect(run.gold).toBe(200)
    expect(run.finds.has).toEqual([])
  })

  it("takes no bid that can't be paid", () => {
    const { run, scene } = witness("auction", { gold: 25 })
    bidUpTo(run, scene, Infinity)
    untilOver(run)
    expect(run.gold).toBeGreaterThanOrEqual(0)
    expect(scene.counts.isHero ? scene.counts.price : 0).toBeLessThan(26)
  })

  it("is easier without the vase, which has to be paid for", () => {
    const { run, scene } = witness("auction", { gold: 200 })
    untilPart(run, "bids")
    const { price } = scene.counts
    strikeAt(run, actorOf(scene, "vase").x)
    untilOver(run)
    expect(run.finds.has).toHaveLength(1)
    expect(200 - run.gold).toBeGreaterThan(price)
  })

  it("isn't held for somebody without gold", () => {
    const { isFor } = happeningOf("auction")
    expect(isFor?.(hall())).toBe(false)
    expect(isFor?.(hall({ gold: 100 }))).toBe(true)
  })
})
