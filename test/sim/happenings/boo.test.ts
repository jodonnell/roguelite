import { describe, expect, it } from "vitest"
import { createFoe } from "@/src/sim/stepFoes"
import { newRun, play, playUntil } from "../play"
import { giveGift } from "@/src/sim/happenings/gifts/give"
import {
  actorOf,
  cameOf,
  hall,
  hasGift,
  jump,
  strikeAt,
  untilOver,
  untilPart,
  witness,
} from "./stage"

describe("the ghost that nobody is afraid of", () => {
  it("comes along with whoever jumps when it says so", () => {
    const { run } = witness("boo")
    untilPart(run, "listens")
    jump(run)
    untilOver(run)
    expect(hasGift(run, "haunt")).toBe(true)
  })

  it("isn't pleased by a jump before that", () => {
    const { run } = witness("boo")
    untilPart(run, "windup")
    jump(run)
    untilOver(run)
    expect(cameOf(run, "boo")).toBe("practices")
    expect(run.happenings.gifts).toEqual([])
  })

  it("tries three times, and is seen to get ready each time", () => {
    const { run } = witness("boo")
    const parts: string[] = []
    playUntil(
      run,
      ({ happenings: { scene } }) => {
        if (scene && parts.at(-1) !== scene.part) parts.push(scene.part)
        return !scene?.isOpen
      },
      {},
      60 * 60,
    )
    const cries = parts.flatMap((part, i) => (part === "listens" ? [i] : []))
    expect(cries).toHaveLength(3)
    for (const at of cries) expect(parts[at - 1]).toBe("windup")
  })

  it("runs from a blow, and leaves its pillowcase to float down with", () => {
    const { run, scene } = witness("boo")
    strikeAt(run, actorOf(scene, "pillowcase").x)
    untilOver(run)
    expect(hasGift(run, "sheet")).toBe(true)
    expect(run.stats.floatSpeed).toBeLessThan(run.stats.fallSpeed)
  })

  it("lets one that floats already float better", () => {
    const run = newRun({ stats: { floatSpeed: 6 } })
    giveGift(run, "sheet")
    expect(run.stats.floatSpeed).toBeLessThan(6)
    expect(run.stats.floatSpeed).toBeGreaterThan(0)
  })

  it("scares the foes of the next few fights, but not a lord", () => {
    const run = hall()
    giveGift(run, "haunt")
    const { hero, rooms, at } = run
    const foe = createFoe("candleback", 1, hero.x + 600, hero.y)
    const lord = createFoe("tollcrab", 2, hero.x + 900, hero.y)
    rooms[at].foes = [foe, lord]
    play(run, {}, 30)
    expect(foe.dazedSteps).toBeGreaterThan(0)
    expect(lord.dazedSteps).toBe(0)
  })
})
