import { describe, expect, it } from "vitest"
import { type FoeName, foes } from "@/src/sim/foes"
import type { FoeKind } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { createFoe } from "@/src/sim/stepFoes"
import { play, playUntil } from "@/test/sim/play"
import {
  cast,
  deedsOf,
  EMPTY,
  holding,
  LONG_HEALTH,
  quietFoe,
  thingsOf,
} from "./cast"

const kinds = Object.keys(foes) as FoeName[]
const isBoss = (kind: FoeName) => !!(foes[kind] as FoeKind).isBoss

/** The hero stands behind, and holds the mirror up to one of two. */
const mirrored = (kind: FoeName) => {
  const run = holding("theOtherOne", EMPTY)
  const { x, y } = run.hero
  const first = createFoe(kind, 5, x + 4 * CELL, y)
  const second = createFoe("candleback", 6, x + 9 * CELL, y)
  quietFoe(run, first, second)
  cast(run)
  return { run, first, second }
}

describe("The Other One", () => {
  it("lets the picture of a foe out of the mirror, which fights the others", () => {
    const { run, first, second } = mirrored("candleback")
    const [other] = thingsOf(run, "double")
    expect(other.double?.kind).toBe("candleback")
    playUntil(run, () => first.health < LONG_HEALTH)
    playUntil(run, () => second.health < LONG_HEALTH)
  })

  it("throws what a foe throws, and none of it at the hero", () => {
    const { run, first, second } = mirrored("sloshpot")
    playUntil(run, ({ shots }) => shots.length > 0)
    for (const shot of run.shots) expect(shot.isFriendly).toBe(true)
    playUntil(
      run,
      () => first.health < LONG_HEALTH || second.health < LONG_HEALTH,
    )
  })

  it.each(kinds.filter((kind) => !isBoss(kind)))(
    "can be a %s, and neither harms its hero nor changes the room",
    (kind) => {
      const { run, first, second } = mirrored(kind)
      const count = run.rooms[run.at].foes.length
      const { health } = run.hero
      run.gold = 50
      for (let i = 0; i < 400; i += 1) {
        // So whatever hurts the hero is the picture's doing.
        first.stunSteps = 100
        second.stunSteps = 100
        play(run, {}, 1)
      }
      expect(run.hero.health).toBe(health)
      expect(run.gold).toBe(50)
      expect(run.rooms[run.at].foes).toHaveLength(count)
    },
  )

  it("breaks at the sight of a boss, which takes the splinters", () => {
    const run = holding("theOtherOne", EMPTY)
    const crab = createFoe("tollcrab", 5, run.hero.x + 6 * CELL, run.hero.y)
    quietFoe(run, crab)
    cast(run)
    expect(thingsOf(run, "double")).toEqual([])
    playUntil(run, () => crab.health < LONG_HEALTH)
  })

  it("is gone in the end", () => {
    const { run } = mirrored("candleback")
    playUntil(run, ({ conjured }) => conjured.length === 0)
  })

  it("costs nothing if nobody is there to look into it", () => {
    expect(deedsOf(cast(holding("theOtherOne", EMPTY)))).toEqual(["failed"])
  })
})
