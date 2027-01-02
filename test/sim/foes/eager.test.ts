import { describe, expect, it } from "vitest"
import { type FoeName, foes } from "@/src/sim/foes"
import type { FoeKind } from "@/src/sim/foes/foe"
import { isLarge } from "@/src/sim/foes/steadfast"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { foeOf } from "../look"
import { play, playUntil, runIn } from "../play"
import { awayFor, provoke } from "./provoked"

/*
 * No blow stops a large foe in what it does, and each stops a small one. So each large one
 * gets to what it is there for before it falls.
 */

const ROOM = `
##############################
#............................#
#............................#
#............................#
#............................#
#............................#
#............................#
#........@...................#
##############################
`
/** What a blow undoes has an answer of its own, and its own test says which. */
const UNDONE: readonly FoeName[] = ["dandelord", "skylurk", "sockdolager"]

const common = (Object.entries(foes) as [FoeName, FoeKind][])
  .filter(([name, kind]) => !kind.isBoss && !kind.helps && name !== "cousin")
  .filter(([, { health }]) => health > 1 && health < 500)
  .map(([name]) => name)

const facing = (name: FoeName, away = awayFor(name)) => {
  const run = runIn(ROOM)
  run.hero.safeSteps = 1e5
  const foe = createFoe(name, 1, run.hero.x + away, run.hero.y)
  foe.health = 1e5
  run.rooms[run.at].foes = [foe]
  return { run, foe }
}

/** A blow that nothing guards against. */
const hit = (run: Run) => {
  const foe = foeOf(run)
  const way = foe.x < run.hero.x ? -1 : 1
  hurtFoe(run, foe, 5, way, { kind: "swing" })
}

const untilItWindsUp = (run: Run) => {
  const foe = foeOf(run)
  for (let i = 0; i < 20 * STEPS_PER_SECOND; i += 1) {
    play(run, provoke(foe, i), 1)
    if (foe.mood === "windup") return
  }
  throw new Error("It never winds up")
}

describe.each(common.filter((name) => !UNDONE.includes(name) && isLarge(name)))(
  "the %s, which is large",
  (name) => {
    it("goes through with its attack, however often it is hit", () => {
      const { run, foe } = facing(name)
      untilItWindsUp(run)
      for (let i = 0; i < 3; i += 1) {
        hit(run)
        expect(foe.mood).toBe("windup")
        play(run, {}, 4)
      }
      playUntil(run, () => foe.mood === "strike", {}, 3 * STEPS_PER_SECOND)
      expect(foe.mood).toBe("strike")
    })
  },
)

describe.each(common.filter((name) => !isLarge(name)))(
  "the %s, which is small",
  (name) => {
    it("is stopped by a blow", () => {
      const { run, foe } = facing(name, 150)
      foe.mood = "windup"
      hit(run)
      expect(foe.mood).toBe("idle")
      expect(foe.stunSteps).toBeGreaterThan(0)
    })
  },
)

describe.each(["overdue", "candleback"] as const)("the %s", (name) => {
  it("answers the first blow at once, also one from behind", () => {
    const { run, foe } = facing(name)
    foe.facing = 1
    run.hero.x = foe.x - 2 * CELL
    hit(run)
    playUntil(run, () => foe.mood === "windup", {}, STEPS_PER_SECOND / 2)
    expect(foe.facing).toBe(-1)
  })
})
