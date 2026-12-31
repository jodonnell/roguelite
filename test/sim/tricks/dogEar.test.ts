import { describe, expect, it } from "vitest"
import { castsOf } from "@/src/sim/conjure"
import { enterRoom } from "@/src/sim/doors"
import { CELL } from "@/src/sim/grid"
import { statsOf } from "@/src/sim/heirs"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "@/test/sim/play"
import { cast, deedsOf, EMPTY, holding } from "@/test/sim/spells/cast"
import { doneBy, foesOf, isFree } from "./wearing"

const swing = (run: Run) => [
  ...play(run, { attack: true }, 1),
  ...playUntil(run, isFree),
]

describe("the dog's ear", () => {
  const FLOOR = EMPTY.replace("@", "@..c")
  const reading = (level: number, picture = EMPTY) => {
    const run = holding("springCabbage", picture)
    Object.assign(run, { stats: statsOf(run.heir, { dogEar: level }) })
    return run
  }

  it("keeps more casts of a found spell", () => {
    const ready = (level: number) => {
      const run = reading(level, FLOOR)
      for (let i = 0; i < 40; i += 1) {
        const [foe] = foesOf(run)
        Object.assign(foe, { health: 1000, x: run.hero.x + 2 * CELL })
        foe.mood = "rest"
        foe.moodSteps = -10_000
        swing(run)
      }
      return castsOf(run)
    }
    expect(ready(0)).toBe(1)
    expect(ready(1)).toBe(2)
    expect(ready(2)).toBe(3)
  })

  it("blows foes away with loose pages as a spell is cast, from the second", () => {
    const pushed = (level: number) => {
      const run = reading(level, EMPTY.replace("@", "@.c"))
      const [foe] = foesOf(run)
      foe.health = 1000
      const events = cast(run)
      expect(deedsOf(events)).toContain("cast")
      return doneBy(events, "dogEar")
    }
    expect(pushed(1)).toEqual([])
    expect(pushed(2)).toEqual(["pages"])
  })

  it("gives the first cast in each room for nothing, at the last level", () => {
    const run = reading(3)
    const { spell } = run
    if (!spell) throw new Error("There is no spell")
    spell.effort = 0
    expect(deedsOf(cast(run))).toContain("cast")
    playUntil(run, isFree)
    expect(deedsOf(cast(run))).toEqual(["failed"])
    const [{ door, to }] = run.castle.rooms[run.at].exits
    const { by } = run.castle.rooms[run.at].exits[0]
    expect(door).toBeGreaterThanOrEqual(0)
    enterRoom(run, to, by)
    run.rooms[run.at].foes = []
    play(run, {}, 60)
    playUntil(run, isFree)
    expect(deedsOf(cast(run))).toContain("cast")
    expect(spell.effort).toBe(0)
  })
})
