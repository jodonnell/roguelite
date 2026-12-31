import { describe, expect, it } from "vitest"
import { giveGift } from "@/src/sim/happenings/gifts/give"
import { happeningOf } from "@/src/sim/happenings"
import { createFoe } from "@/src/sim/stepFoes"
import { play, playUntil } from "../play"
import {
  actorOf,
  cameOf,
  hall,
  hasGift,
  strikeAt,
  untilOver,
  witness,
} from "./stage"

describe("the last foe, who gives up", () => {
  it("isn't a foe any more, and leaves what it has on it", () => {
    const { run } = witness("whiteFlag")
    expect(run.rooms[run.at].foes).toEqual([])
    const coins = run.rooms[run.at].loot.filter(({ look }) => look === "coin")
    expect(coins.length).toBeGreaterThan(0)
  })

  it("isn't one of many, nor a lord, nor one that is about to strike", () => {
    const { finds } = happeningOf("whiteFlag")
    const { run } = witness("whiteFlag")
    const room = run.rooms[run.at]
    const { hero } = run
    const at = (kind: "candleback" | "tollcrab", id = 1) => {
      const foe = createFoe(kind, id, hero.x + 400, hero.y)
      return { ...foe, isGrounded: true }
    }
    room.foes = [at("candleback")]
    expect(finds?.(run)).not.toBe(null)
    room.foes = [at("candleback"), at("candleback", 2)]
    expect(finds?.(run)).toBe(null)
    room.foes = [at("tollcrab")]
    expect(finds?.(run)).toBe(null)
    room.foes = [{ ...at("candleback"), mood: "windup" }]
    expect(finds?.(run)).toBe(null)
  })

  it("pays a little more if it is struck, and that is all", () => {
    const { run, scene } = witness("whiteFlag")
    strikeAt(run, actorOf(scene, "foe").x)
    untilOver(run)
    expect(cameOf(run, "whiteFlag")).toBe("struck")
    expect(hasGift(run, "owes")).toBe(false)
  })

  it("owes the hero one if it is let go", () => {
    const { run } = witness("whiteFlag")
    untilOver(run)
    expect(hasGift(run, "owes")).toBe(true)
  })

  it("comes back with something to eat when the hero is about to fall", () => {
    const run = hall()
    giveGift(run, "owes")
    const { hero, rooms, at } = run
    rooms[at].foes = [createFoe("candleback", 1, hero.x + 900, hero.y)]
    play(run, {}, 5)
    expect(rooms[at].loot).toEqual([])
    hero.health = 20
    playUntil(run, () => rooms[at].loot.some(({ look }) => look === "cake"))
    playUntil(run, () => !hasGift(run, "owes"))
  })
})
