import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest"
import { hit } from "@/src/sim/finds/harm"
import { startMove } from "@/src/sim/hero"
import { allKnacks } from "@/src/sim/heroes/knacks"
import type { Blow, Knack } from "@/src/sim/heroes/knacks/knack"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { play, playUntil, runIn } from "./play"

type Probe = { of: "bellguard"; told: string[] }

/** A knack that notes all that it is told, and does what a test gives it to do. */
const probe: { -readonly [Hook in keyof Knack<Probe>]?: Knack<Probe>[Hook] } =
  {}
const noting = (): Record<string, unknown> => {
  const names = ["step", "move", "after", "strike", "hit", "felled"] as const
  const others = ["takes", "hurt", "landed", "enteredRoom"] as const
  const hooks = [...names, ...others].map((name) => [
    name,
    (state: Probe, ...args: unknown[]) => {
      state.told.push(name)
      const act = probe[name] as ((...all: unknown[]) => unknown) | undefined
      return act?.(state, ...args)
    },
  ])
  return {
    create: (): Probe => ({ of: "bellguard", told: [] }),
    ...Object.fromEntries(hooks),
  }
}

// It stands in for his own, which is put back for the files that share this process.
const table = allKnacks() as { bellguard: unknown }
const { bellguard: own } = table
beforeAll(() => {
  table.bellguard = noting()
})
afterAll(() => {
  table.bellguard = own
})

const HALL = `
##################
#................#
#................#
#................#
#................#
#..@.c...........#
##################
`
const toldOf = (run: Run) => (run.hero.knack as unknown as Probe).told
const foeOf = (run: Run) => run.rooms[run.at].foes[0]
const start = () => {
  const run = runIn(HALL)
  run.hero.safeSteps = 10_000
  return run
}

afterEach(() => {
  for (const name of Object.keys(probe)) Reflect.deleteProperty(probe, name)
})

describe("a knack", () => {
  it("is told of each step, first and last, but not while all stands still", () => {
    const run = start()
    play(run, {}, 1)
    expect(toldOf(run)).toEqual(["step", "after"])
    run.freeze = 1
    play(run, {}, 1)
    expect(toldOf(run)).toHaveLength(2)
  })

  it("sees a press that waits, and can take the hero over", () => {
    const run = start()
    probe.step = (_, { hero }) => {
      if (hero.spellWait === 0) return
      hero.spellWait = 0
      startMove(hero, "knack")
    }
    probe.move = (_, { hero }) => {
      hero.vx = 5
    }
    const { x } = run.hero
    play(run, { spell: true }, 1)
    play(run, { left: true, attack: true }, 3)
    expect(run.hero.x).toBe(x + 4 * 5)
    expect(run.hero.swings).toBe(0)
  })

  it("lets go of the hero when the run is won", () => {
    const run = start()
    startMove(run.hero, "knack")
    run.ending = "won"
    play(run, {}, 1)
    expect(run.hero.move).toBe("free")
  })

  it("can change a blow, and hears that it landed and what fell", () => {
    const run = start()
    const foe = foeOf(run)
    const kinds: Blow["kind"][] = []
    probe.strike = (_, __, blow) => {
      kinds.push(blow.kind)
      blow.damage = foe.health
    }
    play(run, { attack: true }, 1)
    playUntil(run, () => foeOf(run) !== foe, {}, 60)
    expect(kinds).toEqual(["swing"])
    expect(toldOf(run)).toContain("hit")
    expect(toldOf(run)).toContain("felled")
  })

  it("has no part in what a find strikes, but hears who fell by it", () => {
    const run = start()
    const foe = foeOf(run)
    hit(run, foe, 1, 0)
    expect(foe.health).toBeLessThan(kindOf(foe.kind).health)
    expect(toldOf(run)).toEqual([])
    hit(run, foe, foe.health, 0)
    expect(toldOf(run)).toEqual(["felled"])
  })

  it("can strike through a ward", () => {
    const run = start()
    const foe = foeOf(run)
    const { health } = foe
    foe.isWarded = true
    probe.strike = (_, __, blow) => {
      blow.isMighty = true
    }
    hurtFoe(run, foe, 1, 1, { kind: "swing" })
    expect(foe).toMatchObject({ isWarded: false, health: health - 1 })
  })

  it("can take what would hurt the hero, and hears of what did", () => {
    const run = runIn(HALL)
    run.stats.tender = 1
    const { hero } = run
    const { health } = hero
    probe.takes = () => true
    hurtHero(run, 5, 0)
    expect(hero.health).toBe(health)
    expect(toldOf(run)).not.toContain("hurt")
    probe.takes = () => false
    hurtHero(run, 5, 0)
    expect(hero.health).toBe(health - 5)
    expect(toldOf(run)).toContain("hurt")
  })

  it("is told of a landing", () => {
    const run = start()
    playUntil(run, ({ hero }) => !hero.isGrounded, { jump: true })
    expect(toldOf(run)).not.toContain("landed")
    playUntil(run, ({ hero }) => hero.isGrounded)
    expect(toldOf(run)).toContain("landed")
  })
})
