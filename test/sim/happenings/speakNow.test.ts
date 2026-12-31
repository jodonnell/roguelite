import { describe, expect, it } from "vitest"
import { createFoe } from "@/src/sim/stepFoes"
import { play } from "../play"
import { cameOf, hasGift, untilOver, untilPart, witness } from "./stage"

describe("the wedding of salt and pepper", () => {
  it("is off if the hero swings when it is asked to", () => {
    const { run } = witness("speakNow")
    const { edge } = run.stats
    untilPart(run, "silence")
    play(run, { attack: true }, 2)
    untilOver(run)
    expect(cameOf(run, "speakNow")).toBe("objected")
    expect(hasGift(run, "pinch")).toBe(true)
    expect(run.stats.edge).toBeGreaterThan(edge)
  })

  it("takes no notice of a blow before that", () => {
    const { run } = witness("speakNow")
    play(run, { attack: true }, 2)
    untilOver(run)
    expect(cameOf(run, "speakNow")).toBe("wed")
  })

  it("has the two write to a guest who kept quiet, with gold for each room", () => {
    const { run } = witness("speakNow")
    untilOver(run)
    expect(hasGift(run, "notes")).toBe(true)
    const { gold, hero, rooms, at } = run
    rooms[at].foes = [createFoe("candleback", 1, hero.x + 700, hero.y)]
    play(run, {}, 5)
    expect(run.gold).toBe(gold)
    rooms[at].foes = []
    play(run, {}, 5)
    expect(run.gold).toBeGreaterThan(gold)
  })
})
