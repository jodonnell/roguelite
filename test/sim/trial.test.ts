import { enterRoom } from "@/src/sim/doors"
import { describe, expect, it } from "vitest"
import type { GameEvent } from "@/src/sim/events"
import { FIRST_RINGER } from "@/src/sim/firstCastle"
import { type Ringer, statsOf } from "@/src/sim/ringers"
import { parts } from "@/src/sim/parts"
import { CELL, SCREEN_WIDTH } from "@/src/sim/grid"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { hurtFoe } from "@/src/sim/hurt"
import { rooms } from "@/src/sim/rooms"
import { startRun } from "@/src/sim/run"
import { kindOf } from "@/src/sim/stepFoes"
import type { Run } from "@/src/sim/state"
import { OWN_WAYS, stepTrial } from "@/src/sim/trial"
import { play, playUntil } from "./play"

const RINGER: Ringer = { ...FIRST_RINGER, hero: "warhorse" }
const stats = statsOf(RINGER, {})
const begin = (random: number, isNew: boolean, part = 0) =>
  startRun({ random, ringer: RINGER, stats, color: 1, gone: 3, isNew, part })
const seeds = Array.from({ length: 20 }, (_, i) => i)
const kindsIn = ({ castle }: ReturnType<typeof begin>) =>
  castle.rooms.map(({ template }) => rooms[template].kind)

describe("a hero whom the family has never sent", () => {
  it("comes into a room to try itself out in first, and no other hero does", () => {
    for (const seed of seeds) {
      const run = begin(seed, true)
      const [{ to }] = run.castle.rooms[run.castle.start].exits
      expect(kindsIn(run).indexOf("trial")).toBe(to)
      expect(kindsIn(begin(seed, false))).not.toContain("trial")
    }
  })

  /** A hero of this kind that is in there for the first time. */
  const enter = (hero: HeroName) => {
    const ringer = { ...RINGER, hero }
    const run = startRun({
      random: 1,
      ringer,
      stats: statsOf(ringer, {}),
      color: 1,
      gone: 3,
      isNew: true,
    })
    const [{ to, by }] = run.castle.rooms[run.at].exits
    enterRoom(run, to, by)
    run.hero.safeSteps = 0
    return { run, foes: run.rooms[run.at].foes }
  }
  const names = Object.keys(heroes) as HeroName[]
  const tellOwnWay = (run: Run) => {
    const [what] = OWN_WAYS[run.ringer.hero]
    const { x, y } = run.hero
    run.events = [{ type: "knack", what, x, y } as GameEvent]
    if (what === "foeHit") run.events = [{ type: what, x, y } as GameEvent]
    stepTrial(run)
  }

  it("has a moment before the foe that it woke does anything", () => {
    const { run, foes } = enter("miller")
    tellOwnWay(run)
    expect(foes[0].isAsleep).toBe(false)
    const { health } = run.hero
    run.hero.x = foes[0].x - 4 * CELL
    play(run, {}, 30)
    expect(foes[0].mood).toBe("rest")
    expect(run.hero.health).toBe(health)
    playUntil(run, () => foes[0].mood === "windup")
  })

  it("finds one easy foe there, in sight and asleep", () => {
    for (const hero of names) {
      const { run, foes } = enter(hero)
      expect(foes).toHaveLength(1)
      expect(kindOf(foes[0].kind).isBoss).toBeFalsy()
      expect(foes[0].reign).toBeFalsy()
      expect(foes[0].x - run.hero.x).toBeLessThan(SCREEN_WIDTH)
      const { health } = run.hero
      play(run, {}, 1200)
      // Not even who stumbles over it is hurt.
      run.hero.x = foes[0].x
      play(run, {}, 30)
      expect(foes[0].isAsleep).toBe(true)
      expect(run.hero.health).toBe(health)
    }
  })

  it("begins in the entrance of the part that it sets out in, further in", () => {
    for (const [part, { starts }] of parts.entries()) {
      if (part === 0) continue
      const run = begin(part, true, part)
      expect(starts).toContain(run.castle.rooms[run.castle.start].template)
      expect(kindsIn(run)).not.toContain("trial")
      expect(run.isNew).toBe(true)
    }
  })

  it("has nothing hidden there, as its lessons hang there", () => {
    for (let seed = 0; seed < 40; seed += 1) {
      const run = begin(seed, true, 1 + (seed % (parts.length - 1)))
      const rooms = run.secrets.laid.map(({ room }) => room)
      expect(rooms).not.toContain(run.castle.start)
    }
  })

  it("wakes it by the hero's own way to strike, and by nothing else", () => {
    const { run, foes } = enter("grandmother")
    run.hero.x = foes[0].x - 90
    foes[0].health = 1000
    run.hero.facing = 1
    play(run, { attack: true }, 2)
    play(run, {}, 40)
    expect(foes[0].health).toBeLessThan(1000)
    expect(foes[0].isAsleep).toBe(true)
    for (const hero of names) {
      const { run: other, foes: there } = enter(hero)
      tellOwnWay(other)
      expect(there[0].isAsleep, hero).toBe(false)
      const { health } = other.hero
      playUntil(other, () => there[0].mood === "windup")
      playUntil(other, () => other.hero.health < health)
    }
  })

  it("lets nobody fall in there, however long they stand still", () => {
    for (const hero of names) {
      const { run } = enter(hero)
      tellOwnWay(run)
      const { health } = run.hero
      playUntil(run, () => run.hero.health < health)
      // It takes four hits at least, and not even they are enough.
      expect(health - run.hero.health).toBeLessThanOrEqual(health / 4 + 1)
      // A hit may throw it as far as a door.
      const { x } = run.hero
      play(run, {}, 2400, () => {
        run.hero.x = x
        return false
      })
      expect(run.ending, hero).toBe(null)
      expect(run.hero.health).toBeGreaterThan(0)
    }
  })

  it("leaves cake enough for all that was lost", () => {
    const { run, foes } = enter("magpie")
    tellOwnWay(run)
    run.hero.health = 5
    hurtFoe(run, foes[0], foes[0].health, 1)
    stepTrial(run)
    const cakes = run.rooms[run.at].loot.filter(({ look }) => look === "cake")
    const healed = cakes.reduce((sum, { value }) => sum + value, 0)
    expect(run.hero.health + healed).toBeGreaterThanOrEqual(run.stats.health)
  })
})
