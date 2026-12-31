import { describe, expect, it } from "vitest"
import { hurtHero } from "@/src/sim/hurt"
import { giveGift } from "@/src/sim/happenings/gifts/give"
import { newRun, play } from "../play"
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

describe("the birthday of somebody who isn't there", () => {
  it("gives a wish to whoever sits through the song", () => {
    const { run, scene } = witness("seventh")
    walkTo(run, actorOf(scene, "chair").x)
    untilPart(run, "blows")
    play(run, {}, 30)
    strikeAt(run, actorOf(scene, "cakeTable").x)
    untilOver(run)
    expect(hasGift(run, "wish")).toBe(true)
  })

  it("is only cake for one who strikes first", () => {
    const { run, scene } = witness("seventh")
    const events = strikeAt(run, actorOf(scene, "cakeTable").x)
    expect(events.some(({ type }) => type === "cake")).toBe(true)
    untilOver(run)
    expect(cameOf(run, "seventh")).toBe("eaten")
    expect(hasGift(run, "wish")).toBe(false)
  })

  it("grants the wish once, where the hero would fall", () => {
    const run = newRun()
    giveGift(run, "wish")
    const { hero } = run
    hurtHero(run, 10_000, 0)
    expect(run.ending).toBe(null)
    expect(hero.health).toBeGreaterThan(0)
    hero.safeSteps = 0
    play(run, {}, 60)
    hero.safeSteps = 0
    hurtHero(run, 10_000, 0)
    expect(run.ending).toBe("fallen")
  })
})
