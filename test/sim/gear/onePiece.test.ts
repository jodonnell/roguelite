import { describe, expect, it } from "vitest"
import { type PieceName, pieceOf } from "@/src/sim/gear"
import { BURN_STEPS, GUST_REACH } from "@/src/sim/gear/powers/pieces"
import { heroes, type HeroName } from "@/src/sim/heroes"
import { SAFE_STEPS } from "@/src/sim/hurt"
import { createKnack } from "@/src/sim/knack"
import { spillGold } from "@/src/sim/loot"
import type { Run } from "@/src/sim/state"
import { putFoe } from "@/test/sim/finds/field"
import { play, playUntil, struckBy } from "@/test/sim/play"
import { isReady } from "../look"
import { inField } from "./dress"

/** A hero in an empty room with this on, and nothing else. */
const wearing = (piece: PieceName | null, tier = 0): Run => {
  const run = inField("nightPorter", 0)
  if (piece) {
    pieceOf(piece).change(run.stats, [2.4, 3.8, 5.3, 6.5, 7.3][tier])
    run.hero.airJumps = run.stats.airJumps
    run.hero.dashes = run.stats.dashes
  }
  return run
}
const swing = (run: Run) => {
  playUntil(run, isReady)
  play(run, { attack: true }, 1)
  return playUntil(run, isReady)
}
const toughFoe = (run: Run, away: number) => {
  const foe = putFoe(run, away)
  foe.health = 5000
  return foe
}
const heroNames = Object.keys(heroes) as HeroName[]

describe("a single piece", () => {
  it("throws a ring with each swing: the Quoit Cuff", () => {
    const rings = (piece: PieceName | null) => {
      const run = wearing(piece)
      const far = toughFoe(run, 420)
      swing(run)
      play(run, {}, 60)
      return 5000 - far.health
    }
    expect(rings(null)).toBe(0)
    expect(rings("quoitCuff")).toBeGreaterThan(0)
  })

  it("has who was hit go on burning, and then no more: the Burnt Mitten", () => {
    const run = wearing("burntMitten")
    const foe = toughFoe(run, 90)
    swing(run)
    const after = foe.health
    play(run, {}, BURN_STEPS * 2)
    expect(foe.health).toBeLessThan(after)
    const burnt = foe.health
    play(run, {}, BURN_STEPS)
    expect(foe.health).toBe(burnt)
  })

  it("burns on while the hero strikes on", () => {
    const run = wearing("burntMitten")
    const foe = toughFoe(run, 90)
    const events = []
    for (let i = 0; i < BURN_STEPS; i += 1) {
      foe.x = run.hero.x + 90
      events.push(...play(run, { attack: i % 4 < 2 }, 1))
    }
    const burns = events.filter(({ type }) => type === "nip")
    expect(burns.length).toBeGreaterThan(2)
  })

  it("hits whoever is near as the hero jumps: the Windsock Cap", () => {
    const run = wearing("windsockCap")
    const near = toughFoe(run, GUST_REACH / 2)
    const far = toughFoe(run, GUST_REACH * 4)
    play(run, { jump: true }, 3)
    expect(near.health).toBeLessThan(5000)
    expect(far.health).toBe(5000)
  })

  it("stuns with the first hit, and only with that: the Bell Bonnet", () => {
    const run = wearing("bellBonnet")
    const foe = toughFoe(run, 90)
    swing(run)
    expect(foe.heldSteps).toBeGreaterThan(0)
    playUntil(run, () => foe.heldSteps === 0, {}, 600)
    foe.x = run.hero.x + 90
    swing(run)
    expect(foe.heldSteps).toBe(0)
  })

  it("stuns those who stand near one that dies: the Kingpin Hat", () => {
    const run = wearing("kingpinHat")
    putFoe(run, 90, { health: 1 })
    const near = toughFoe(run, 260)
    const far = toughFoe(run, 900)
    swing(run)
    expect(near.heldSteps).toBeGreaterThan(0)
    expect(far.heldSteps).toBe(0)
  })

  it("keeps the hero safe for longer after a hit: the Snuffer Hat", () => {
    const isSafe = (piece: PieceName | null) => {
      const run = wearing(piece)
      struckBy(run, putFoe(run, 0))
      run.rooms[run.at].foes = []
      play(run, {}, SAFE_STEPS * 1.3)
      return run.hero.safeSteps > 0
    }
    expect(isSafe(null)).toBe(false)
    expect(isSafe("snufferHat")).toBe(true)
  })

  it("makes the first hit after a dash far harder: the Score Slate", () => {
    const run = wearing("scoreSlate")
    const foe = toughFoe(run, 90)
    const lossOf = () => {
      const { health } = foe
      foe.x = run.hero.x + 90 * run.hero.facing
      foe.y = run.hero.y
      swing(run)
      return health - foe.health
    }
    const plain = lossOf()
    foe.x = run.hero.x + 2000
    play(run, { dash: true }, 1)
    playUntil(run, isReady)
    expect(lossOf()).toBeGreaterThan(plain * 1.5)
    expect(lossOf()).toBe(plain)
  })

  it("jumps and dashes once more, and twice from amethyst on", () => {
    const plain = wearing(null).stats
    for (const [piece, stat] of [
      ["spoolOfString", "airJumps"],
      ["envelopeHat", "dashes"],
    ] as const) {
      expect(wearing(piece).stats[stat]).toBe(plain[stat] + 1)
      expect(wearing(piece, 3).stats[stat]).toBe(plain[stat] + 2)
    }
  })

  it("has coins come from farther away: Barker's Waistcoat", () => {
    const gold = (piece: PieceName | null) => {
      const run = wearing(piece)
      spillGold(run, 6, run.hero.x + 420, run.hero.y - 20)
      play(run, {}, 200)
      return run.gold
    }
    expect(gold(null)).toBe(0)
    expect(gold("barkersWaistcoat")).toBeGreaterThan(0)
  })

  it.each(heroNames)("works with the own blows of the %s", (name) => {
    const run = inField("nightPorter", 0)
    run.heir = { ...run.heir, hero: name }
    const stats = { ...heroes[name].stats }
    for (const piece of ["bellBonnet", "burntMitten"] as const) {
      pieceOf(piece).change(stats, 2.4)
    }
    run.stats = stats
    run.hero.knack = createKnack(name, stats)
    const foe = toughFoe(run, 90)
    playUntil(run, isReady)
    const events = play(run, { attack: true }, 1)
    events.push(...play(run, {}, 200))
    const told = (what: string) =>
      events.some((one) => one.type === "power" && one.what === what)
    expect(foe.health).toBeLessThan(5000)
    expect(told("stun")).toBe(true)
    expect(told("burn")).toBe(true)
  })
})
