import { describe, expect, it } from "vitest"
import type { FindName } from "@/src/sim/finds"
import { isKnackUsed } from "@/src/sim/finds/knackUse"
import { BITE_COST } from "@/src/sim/finds/purseWithTeeth"
import { BEAT_STEPS } from "@/src/sim/finds/threeLeggedMetronome"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { NO_INPUT } from "@/src/sim/input"
import { createKnack } from "@/src/sim/knack"
import { draw, type Keeper, seedRandom } from "@/src/sim/random"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { fieldWith, putFoe } from "../finds/field"
import { play } from "../play"

/*
 * The finds that listen to hits hear those of flour, yarn, fireflies and the bell
 * as well. That must not go on for ever, and no knack may answer to them.
 */

const HEAR_HITS = [
  "jamJarEcho",
  "purseWithTeeth",
  "threeLeggedMetronome",
] as const
const GOLD = 10_000
const heroNames = Object.keys(heroes) as HeroName[]

/** A hero with its knack and these finds, among foes. */
const amongFoes = (hero: HeroName, finds: readonly FindName[]): Run => {
  const run = fieldWith(finds, heroes[hero].stats)
  Object.assign(run, { heir: { ...run.heir, hero } })
  run.hero.knack = createKnack(hero, run.stats)
  run.gold = GOLD
  for (const away of [-250, 150, 320]) putFoe(run, away, { isStill: false })
  return run
}

/** Uses the weapon and the knack as wildly as it can, and counts what comes of it. */
const fight = (run: Run, steps: number) => {
  const keeper: Keeper = { random: seedRandom(3) }
  const { x: middle } = run.hero
  const seen = { hits: 0, uses: 0, bites: 0, echoes: 0, beats: 0, frozen: 0 }
  let [spell, holds] = [false, false]
  for (let i = 0; i < steps; i += 1) {
    if (draw(keeper, 14) === 0) spell = !spell
    if (draw(keeper, 60) === 0) holds = !holds
    if (run.freeze > 0) seen.frozen += 1
    stepRun(run, {
      ...NO_INPUT,
      left: run.hero.x > middle + 100,
      right: run.hero.x < middle - 100,
      attack: holds || i % 8 < 4,
      down: draw(keeper, 4) === 0,
      jump: draw(keeper, 25) === 0,
      spell,
    })
    for (const event of run.events) {
      if (event.type === "foeHit") seen.hits += 1
      if (isKnackUsed(event)) seen.uses += 1
      if (event.type !== "find") continue
      if (event.find === "purseWithTeeth") seen.bites += 1
      if (event.find === "jamJarEcho") seen.echoes += 1
      if (event.find === "threeLeggedMetronome" && event.reach > 0)
        seen.beats += 1
    }
  }
  return seen
}

describe.each(heroNames)("the %s", (hero) => {
  it.each([...HEAR_HITS.map((find) => [find]), HEAR_HITS])(
    "hits no more than it should with %s %s %s",
    (...finds) => {
      const steps = 2000
      const run = amongFoes(hero, finds)
      const { hits, uses, bites, echoes, beats, frozen } = fight(run, steps)
      expect(hits).toBeGreaterThan(0)
      expect(echoes).toBeLessThanOrEqual(uses)
      expect(beats).toBeLessThanOrEqual(steps / BEAT_STEPS + 1)
      expect(bites).toBeLessThanOrEqual(steps / 20)
      expect(run.gold).toBe(GOLD - bites * BITE_COST)
      expect(frozen / steps).toBeLessThan(0.6)

      run.rooms[run.at].foes = []
      play(run, {}, 400)
      const { things } = run.finds
      expect(things.filter(({ lasts }) => lasts < Infinity)).toHaveLength(0)
    },
  )

  it("wakes the finds that wait for a dash, however it does that", () => {
    const names = ["quarrelsomeKettle", "leftBehindShadow"] as const
    const run = amongFoes(hero, names)
    const left = () => run.finds.things.map(({ find }) => find)
    stepRun(run, { ...NO_INPUT, dash: true })
    for (let i = 0; i < 40 && left().length === 0; i += 1) {
      stepRun(run, { ...NO_INPUT, dash: true })
    }
    expect(left()).toEqual(expect.arrayContaining([...names]))
    expect(left().filter((find) => find === "leftBehindShadow")).toHaveLength(1)
  })

  it("lets the echoes out of the jar with its knack", () => {
    const run = amongFoes(hero, ["jamJarEcho"])
    // The miller hits seldom, and has flour for a throw as seldom.
    expect(fight(run, 6000).echoes).toBeGreaterThan(0)
  })
})
