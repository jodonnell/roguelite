import { describe, expect, it } from "vitest"
import { onward } from "@/src/sim/descent"
import {
  cunningOf,
  type Hoard,
  MOST_CUNNING,
  NO_HOARD,
  takeFrom,
} from "@/src/sim/hunter/hoard"
import { isHere } from "@/src/sim/hunter/hunter"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import { createLegacy, endRun, learnedIn } from "@/src/sim/legacy"
import { launch } from "@/src/sim/shots"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import type { Run } from "@/src/sim/state"
import { createOldFamily } from "../family"
import { play, playUntil } from "../play"
import { chased, huntOf } from "./hunts"

const WREN = { name: "Wren Tully", hero: "bellguard", gold: 300 } as const
const ODA = { name: "Oda Tully", hero: "beekeeper", gold: 112 } as const

/** What it holds after it has felled these, one after the other. */
const after = (...heirs: readonly (typeof WREN | typeof ODA)[]): Hoard =>
  heirs.reduce<Hoard>(takeFrom, NO_HOARD)

const met = (hoard: Hoard = NO_HOARD, seed = 1) => {
  const run = chased({ hoard, seed })
  playUntil(run, isHere, {}, 4000)
  return { run, foe: huntOf(run).foe }
}

/** The bat is only knocked down by a last blow, so it has its own shape first. */
const beat = (run: Run) => {
  const { foe } = huntOf(run)
  playUntil(run, () => foe.attack === "stands", {}, 60 * STEPS_PER_SECOND)
  hurtFoe(run, foe, 1e6, 1)
}

/** The last blow that this heir ever gets is one of these. */
const fellBy = (run: Run, by: Parameters<typeof hurtHero>[3]) => {
  Object.assign(run.hero, { safeSteps: 0, health: 1, moths: 0, eggs: 0 })
  hurtHero(run, 1e6, run.hero.x + 1, by)
  play(run, {}, STEPS_PER_SECOND / 2)
}

describe("the hoard of the hunter", () => {
  it("gets what whoever it fells has on it, but for what gets home from any fall", () => {
    const { run, foe } = met(after(ODA))
    run.gold = 300
    const home = Math.floor(300 * run.stats.homeShare)
    expect(home).toBeGreaterThan(0)
    fellBy(run, { foe })
    expect(run.hoard.gold).toBe(ODA.gold + 300 - home)
    const legacy = createOldFamily()
    endRun(legacy, run)
    expect(legacy.gold).toBe(home)
    expect(legacy.hoard.gold).toBe(ODA.gold + 300 - home)
    expect(legacy.family.at(-1)?.lost).toBe(300)
    expect(legacy.hoard.kept.map(({ hero }) => hero)).toEqual([
      "beekeeper",
      run.heir.hero,
    ])
    expect(legacy.family.at(-1)?.heaps).toEqual({
      home,
      lucky: 0,
      hunter: 300 - home,
    })
  })

  it("takes it once, however long the fall is looked at", () => {
    const { run, foe } = met()
    run.gold = 300
    fellBy(run, { foe })
    const { gold } = run.hoard
    play(run, {}, STEPS_PER_SECOND)
    expect(run.hoard.gold).toBe(gold)
    expect(run.gold + gold).toBe(300)
    expect(run.hoard.felled).toBe(1)
  })

  it("takes nothing of who is helped up again, until that one falls for good", () => {
    const { run } = met()
    run.heir = { ...run.heir, quirk: "greatAunt" }
    run.gold = 300
    /** One of its coins hits in the middle of a step, as it does in a fight. */
    const fellByCoin = () => {
      const { hero } = run
      Object.assign(hero, { safeSteps: 0, health: 1, moths: 0, eggs: 0 })
      run.freeze = 0
      launch(run, {
        look: "florin",
        size: 36,
        damage: 50,
        gravity: 0,
        x: hero.x,
        y: hero.y,
        vx: 0,
        vy: 0,
        thrower: { type: "foe", kind: "vespergilt", isChampion: false },
      })
      play(run, {}, 1)
    }
    fellByCoin()
    expect(run.ending).toBeNull()
    expect(run.gold).toBe(300)
    expect(run.hoard).toEqual(NO_HOARD)
    fellByCoin()
    expect(run.ending).toBe("fallen")
    const home = Math.floor(300 * run.stats.homeShare)
    expect(run.hoard).toMatchObject({ gold: 300 - home, felled: 1 })
  })

  it("stays by whoever it felled, and lays no hand on them any more", () => {
    // It gets to its feet where there is a floor for that.
    const { run, foe } = met(after(ODA), 2)
    run.stats.health = run.hero.health = 1e6
    playUntil(run, () => foe.attack === "stands", {}, 60 * STEPS_PER_SECOND)
    Object.assign(foe, { attack: "rush", mood: "windup", moodSteps: 0 })
    fellBy(run, { foe })
    const { x } = foe
    play(run, {}, 2 * STEPS_PER_SECOND)
    expect(foe.attack).toBe("stands")
    expect(foe.mood).toBe("idle")
    expect(Math.abs(foe.x - x)).toBeLessThan(foe.width)
  })

  it("gets nothing of who falls to anything else", () => {
    const { run } = met(after(ODA))
    run.gold = 300
    fellBy(run, "spikes")
    expect(run.gold).toBe(300)
    expect(run.hoard).toEqual(after(ODA))
  })

  it("goes along into the next part of the castle", () => {
    const { run } = met(after(WREN, ODA))
    run.last = 4
    run.passing = 1e6
    const next = onward(run)
    expect(next.hoard).toEqual(run.hoard)
    expect(huntOf(next).foe.hoard).toEqual(run.hoard)
  })

  it("is all given back to who beats it, to be carried home", () => {
    const { run } = met(after(WREN, ODA))
    const own = met().run
    beat(own)
    beat(run)
    const lying = ({ rooms, at }: Run) =>
      rooms[at].loot.reduce((sum, { value }) => sum + value, 0)
    expect(lying(run) - lying(own)).toBe(WREN.gold + ODA.gold)
    expect(run.hoard.gold).toBe(0)
    expect(run.hoard.kept).toEqual([])
    expect(run.hoard.returned).toEqual([
      { name: run.heir.name, gold: WREN.gold + ODA.gold },
    ])
    expect(run.events).toContainEqual(
      expect.objectContaining({ what: "beaten", gold: WREN.gold + ODA.gold }),
    )
  })

  it("is empty for good once it was beaten, also if the page is closed", () => {
    const { run } = met(after(WREN))
    beat(run)
    expect(learnedIn(createLegacy(1), run).hoard.gold).toBe(0)
  })

  it("makes it more cunning with each heir, up to a point", () => {
    expect(cunningOf({})).toBe(0)
    expect(after(WREN).cunning).toBe(1)
    const many = after(...Array.from({ length: 20 }, () => ODA))
    expect(many.cunning).toBe(MOST_CUNNING)
    expect(many.gold).toBe(20 * ODA.gold)
  })

  it("leaves it a step less cunning when it loses that", () => {
    const { run } = met(after(WREN, ODA, WREN))
    beat(run)
    expect(run.hoard.cunning).toBe(2)
    const { run: other } = met()
    beat(other)
    expect(other.hoard.cunning).toBe(0)
    expect(other.hoard.returned).toEqual([])
  })
})
