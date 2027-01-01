import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { heroes, type HeroName } from "@/src/sim/heroes"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import type { Input } from "@/src/sim/input"
import { createFoe } from "@/src/sim/stepFoes"
import { play, runIn } from "./play"

/*
 * How the heroes move and how blows feel has been played and approved. These are
 * the numbers of that, so this file is an exception: whoever changes one of them
 * by accident hears of it here.
 */

const HALL = `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#.......@......................#
################################
`

const start = (hero: HeroName) =>
  runIn(HALL, {
    ringer: { name: "Wren", hero, quirk: "storyteller" },
    stats: { ...heroes[hero].stats, dashes: 1 },
  })

/** How far a hero gets in half a second with these buttons, and how high. */
const go = (hero: HeroName, keys: Partial<Input>) => {
  const run = start(hero)
  const { x, y } = run.hero
  let top = y
  play(run, keys, 30, ({ hero: now }) => {
    top = Math.min(top, now.y)
    return false
  })
  return [Math.round(run.hero.x - x), Math.round(y - top)]
}

/** The step in which a blow lands, how much it does, and how it moves a foe. */
const strike = (hero: HeroName) => {
  const run = start(hero)
  const foe = createFoe("candleback", 1, run.hero.x + 1.6 * CELL, run.hero.y)
  foe.health = 1000
  foe.stunSteps = 999
  run.rooms[run.at].foes = [foe]
  let step = 0
  let landed = 0
  const watch = () => {
    if (foe.health < 1000 && !landed) landed = step
    step += 1
    return landed > 0
  }
  // The miller strikes only once he lets go.
  play(run, { attack: true }, heroes[hero].stats.windup, watch)
  play(run, {}, 90, watch)
  return { landed, damage: 1000 - foe.health, freeze: run.freeze }
}

describe("what has been approved stays as it is", () => {
  it.each(Object.keys(heroes) as HeroName[])("for the %s", (hero) => {
    expect({
      runs: go(hero, { right: true }),
      jumps: go(hero, { jump: true, right: true }),
      dashes: go(hero, { dash: true }),
      strikes: strike(hero),
    }).toMatchSnapshot()
  })

  it("for a blow that a foe feels", () => {
    const run = start("bellguard")
    const foe = createFoe("candleback", 1, run.hero.x + 5 * CELL, run.hero.y)
    run.rooms[run.at].foes = [foe]
    hurtFoe(run, foe, 5, 1)
    const { vx, vy, stunSteps, mood } = foe
    expect({ vx, vy, stunSteps, mood, freeze: run.freeze }).toMatchSnapshot()
  })

  it("for a blow that the hero feels", () => {
    const run = start("bellguard")
    hurtHero(run, 5, run.hero.x + 10)
    const { vx, vy, safeSteps } = run.hero
    expect({ vx, vy, safeSteps, freeze: run.freeze }).toMatchSnapshot()
  })
})
