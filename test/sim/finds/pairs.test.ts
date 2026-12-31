import { describe, expect, it } from "vitest"
import { findNames, type FindName, findOf } from "@/src/sim/finds"
import { pairOf, pairs } from "@/src/sim/finds/pairs"
import { STEAM_REACH } from "@/src/sim/finds/quarrelsomeKettle"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { fieldWith, lossOf, putFoe } from "./field"

const isReady = ({ freeze, hero }: Run) => freeze === 0 && hero.move === "free"
const swing = (run: Run) => {
  playUntil(run, isReady)
  run.hero.facing = 1
  const events = play(run, { attack: true }, 1)
  return [...events, ...playUntil(run, isReady)]
}
/** Is touched once, by a foe that then is gone. */
const touch = (run: Run) => {
  playUntil(run, isReady)
  const { foes } = run.rooms[run.at]
  putFoe(run, 0)
  run.hero.safeSteps = 0
  play(run, {}, 1)
  run.rooms[run.at].foes = foes.slice(0, -1)
  run.hero.safeSteps = Infinity
  playUntil(run, isReady)
}
const fellOne = (run: Run) => {
  putFoe(run, 100, { health: 1 })
  swing(run)
}

describe("pairs that do something wonderful", () => {
  it("are told of, by either of the two, and never twice", () => {
    expect(pairs.length).toBeGreaterThanOrEqual(6)
    const seen = new Set<string>()
    for (const { both, line } of pairs) {
      const [one, other] = both
      expect(findNames).toContain(one)
      expect(one).not.toBe(other)
      expect(pairOf(one, [other])?.line).toBe(line)
      expect(pairOf(other, [one])?.line).toBe(line)
      expect(line.length).toBeLessThan(80)
      seen.add([...both].sort().join())
    }
    expect(seen.size).toBe(pairs.length)
    expect(pairOf("lateClock", [])).toBeUndefined()
  })

  it("have steam strike like a thundercloud", () => {
    const strikes = (finds: readonly FindName[]) => {
      const run = fieldWith(finds)
      const foe = putFoe(run, -40)
      play(run, { right: true, dash: true }, 1)
      play(run, {}, 100)
      return lossOf(foe)
    }
    expect(strikes(["quarrelsomeKettle", "sockThunder"])).toBeGreaterThan(
      strikes(["quarrelsomeKettle"]) + strikes(["sockThunder"]),
    )
  })

  it("have a comet that runs drag the steam along", () => {
    const scalds = (finds: readonly FindName[]) => {
      const run = fieldWith(finds)
      const { x } = run.hero
      play(run, {}, 40)
      play(run, { right: true, dash: true }, 1)
      play(run, {}, 12)
      const cloud = run.finds.things.find(
        ({ find }) => find === "quarrelsomeKettle",
      )
      return (cloud?.x ?? 0) - x
    }
    const alone = scalds(["quarrelsomeKettle"])
    const both = scalds(["quarrelsomeKettle", "cometOnALeash"])
    expect(both).toBeGreaterThan(alone + STEAM_REACH)
  })

  it("mend the crown with a wound that never comes", () => {
    const run = fieldWith(["eggshellCrown", "lateClock"])
    touch(run)
    expect(findOf("eggshellCrown").isOut?.(run)).toBe(true)
    putFoe(run, 400)
    fellOne(run)
    expect(findOf("eggshellCrown").isOut?.(run)).toBe(false)
  })

  it("have fire reach farther while the hero is large", () => {
    const reached = (isLarge: boolean) => {
      const run = fieldWith(["tableForOne", "dragonsLeftovers"])
      run.finds.tallies.tableForOne = isLarge ? 500 : 0
      const foe = putFoe(run, 440)
      swing(run)
      play(run, {}, 30)
      return lossOf(foe) > 0
    }
    expect(reached(false)).toBe(false)
    expect(reached(true)).toBe(true)
  })

  it("have chairs make foes float", () => {
    const run = fieldWith(["movingGhost", "moonInABucket"])
    const foe = putFoe(run, 500, { isStill: false })
    const { y } = foe
    playUntil(run, () => foe.y < y - 50, {}, 250)
  })

  it("let bees out of an explosion", () => {
    const run = fieldWith(["pottersApology", "pickledBees"])
    putFoe(run, 700)
    putFoe(run, 400, { health: 1 })
    run.hero.x += 300
    swing(run)
    const bees = () =>
      run.finds.things.filter(({ find }) => find === "pickledBees").length
    playUntil(run, () => bees() >= 3, {}, 60)
  })

  it("have ghosts explode when their time is up", () => {
    const run = fieldWith(["guestBook", "pottersApology"])
    putFoe(run, 100, { health: 1 })
    swing(run)
    const isThere = (find: FindName) =>
      run.finds.things.some((thing) => thing.find === find)
    playUntil(run, () => !isThere("pottersApology"), {}, 100)
    putFoe(run, 600)
    playUntil(run, () => !isThere("guestBook"), {}, 2000)
    play(run, {}, 1)
    expect(isThere("pottersApology")).toBe(true)
  })
})
