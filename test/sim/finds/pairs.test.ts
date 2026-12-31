import { describe, expect, it } from "vitest"
import { findNames, type FindName, findOf } from "@/src/sim/finds"
import { pairOf, pairs } from "@/src/sim/finds/pairs"
import { STEAM_REACH } from "@/src/sim/finds/quarrelsomeKettle"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { fieldWith, lossOf, plungeDown, putFoe } from "./field"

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

  it("turn foes into jars, and jars into bees", () => {
    const run = fieldWith(["pottersApology", "pickledBees"])
    fellOne(run)
    playUntil(run, isReady)
    const [jar] = run.rooms[run.at].props
    run.hero.x = jar.x - 100
    expect(findOf("pickledBees").count?.(run)).toBe(0)
    swing(run)
    expect(findOf("pickledBees").count?.(run)).toBeGreaterThan(0)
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

  it("let a plunge bounce off one's own shadow, once", () => {
    const bounces = (finds: readonly FindName[]) => {
      const run = fieldWith(finds)
      const { x } = run.hero
      play(run, { right: true, dash: true }, 1)
      playUntil(run, isReady)
      run.hero.x = x
      return plungeDown(run).filter(({ type }) => type === "bounce").length
    }
    expect(bounces(["leftBehindShadow"])).toBe(0)
    expect(bounces(["leftBehindShadow", "duchessCushion"])).toBe(1)
  })

  it("have a jar that flies burst as wide as an egg", () => {
    const reachOf = (finds: readonly FindName[]) => {
      const run = fieldWith(finds)
      const { x, y } = run.hero
      const jar = { kind: "jar", id: 7000, x: x + 90, y, hits: 1 } as const
      run.rooms[run.at].props.push(jar)
      putFoe(run, 400)
      run.finds.has = [...finds]
      const events = [...swing(run), ...play(run, {}, 60)]
      return Math.max(
        ...events.map((one) => (one.type === "find" ? one.reach : 0)),
      )
    }
    expect(reachOf(["pottersApology", "gandersCough"])).toBeGreaterThan(
      reachOf(["pottersApology"]),
    )
  })

  it("bring lightning down on the beat", () => {
    const run = fieldWith(["threeLeggedMetronome", "sockThunder"])
    const beside = putFoe(run, 330)
    putFoe(run, 100)
    run.finds.tallies.threeLeggedMetronome = 0
    swing(run)
    expect(lossOf(beside)).toBeGreaterThan(0)
  })

  it("breathe fire with every swing while the hero is large", () => {
    const run = fieldWith(["tableForOne", "dragonsLeftovers"])
    run.finds.tallies.tableForOne = 500
    const foe = putFoe(run, run.stats.reach + 200)
    const { x } = foe
    for (let i = 0; i < 3; i += 1) {
      foe.x = x
      const before = foe.health
      swing(run)
      play(run, {}, 30)
      expect(foe.health).toBeLessThan(before)
    }
  })

  it.each([
    [["eggshellCrown", "lastCandleEnd"] as const],
    [["lastCandleEnd", "eggshellCrown"] as const],
  ])("keep the flames lit for a crown, as %s", (finds) => {
    const run = fieldWith(finds)
    run.finds.tallies.lastCandleEnd = 3
    touch(run)
    expect(findOf("lastCandleEnd").count?.(run)).toBe(3)
    // Now there is nothing left to take the wound.
    touch(run)
    expect(findOf("lastCandleEnd").count?.(run)).toBe(0)
  })

  it("mend the crown with a wound that never comes", () => {
    const run = fieldWith(["eggshellCrown", "lateClock"])
    touch(run)
    expect(findOf("eggshellCrown").isOut?.(run)).toBe(true)
    putFoe(run, 400)
    fellOne(run)
    expect(findOf("eggshellCrown").isOut?.(run)).toBe(false)
  })

  it("pay more for applause in the last light of a sunset", () => {
    const coins = (hasSun: boolean) => {
      const run = fieldWith(["bottledSunset", "jestersApplause"])
      if (hasSun) {
        run.finds.tallies.bottledSunset = 1
        putFoe(run, 500)
        playUntil(run, ({ finds }) => finds.things.length > 0)
        run.rooms[run.at].foes = []
      }
      putFoe(run, 400, { isStill: false })
      fellOne(run)
      const { loot } = run.rooms[run.at]
      return loot.reduce((sum, { value }) => sum + value, run.gold)
    }
    expect(coins(true)).toBeGreaterThan(2 * coins(false))
  })

  it("have a purse lay an egg now and then", () => {
    const run = fieldWith(["purseWithTeeth", "gandersCough"])
    run.gold = 100
    putFoe(run, 300)
    playUntil(
      run,
      ({ finds }) => finds.things.some(({ find }) => find === "gandersCough"),
      {},
      400,
    )
  })

  it("send hushed shots back", () => {
    const run = fieldWith(["cheatingRacket", "librariansShush"])
    run.spell = { name: "springCabbage", effort: 1000 }
    const foe = putFoe(run, 500)
    const { x, y } = run.hero
    const flight = { size: 30, damage: 10, gravity: 0, vx: -1, vy: 0 }
    launch(run, { look: "blot", x: x + 300, y: y - 60, ...flight })
    play(run, { conjure: true }, 2)
    expect(run.shots.every(({ isFriendly }) => isFriendly)).toBe(true)
    playUntil(run, () => lossOf(foe) > 0)
  })

  it("have chairs make foes float", () => {
    const run = fieldWith(["movingGhost", "moonInABucket"])
    const foe = putFoe(run, 500, { isStill: false })
    const { y } = foe
    const jar = {
      kind: "jar",
      id: 7000,
      x: run.hero.x + 90,
      y,
      hits: 1,
    } as const
    run.rooms[run.at].props.push(jar)
    swing(run)
    playUntil(run, () => foe.y < y - 100)
  })

  it("let the echoes out with a spell", () => {
    const run = fieldWith(["jamJarEcho", "librariansShush"])
    run.spell = { name: "springCabbage", effort: 1000 }
    putFoe(run, 100)
    swing(run)
    putFoe(run, -200)
    const events = play(run, { conjure: true }, 2)
    const echoes = events.filter(
      (one) => one.type === "find" && one.find === "jamJarEcho",
    )
    expect(echoes).toHaveLength(1)
  })
})
