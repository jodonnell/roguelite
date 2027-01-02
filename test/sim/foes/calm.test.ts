import { describe, expect, it } from "vitest"
import { champions } from "@/src/sim/champions"
import { type FoeName, foes } from "@/src/sim/foes"
import type { Foe, FoeKind } from "@/src/sim/foes/foe"
import { NO_HOARD } from "@/src/sim/hunter/hoard"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import type { Shot } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { meet as meetChampion } from "../champions/arena"
import { play, runIn } from "../play"
import { awayFor, provoke } from "./provoked"

/*
 * An attack is easy to see because there is time to see it, and not because of signs that
 * lie over it. So no foe may be quicker than this, and nothing that it throws faster.
 * Lords aren't held to it: each of them is learnt by itself.
 */

/** A player answers a warning a third of a second after it began, and then has to get away. */
const SHORTEST = 0.7 * STEPS_PER_SECOND
/** A further blow of a row that was clearly begun may follow sooner. */
const SHORTEST_AGAIN = 0.5 * STEPS_PER_SECOND
/** In pixels for each step: this takes nearly four seconds from one edge of the picture to the other. */
const FASTEST = 8.5 + 1e-6
/** So many things of one foe may be in the air at once: the two stars of a great bell. */
const MOST_IN_AIR = 12
const WATCHED = 40 * STEPS_PER_SECOND

const ROOM = `
######################################
#....................................#
#....................................#
#....................................#
#....................................#
#....................................#
#....................................#
#....................................#
#....................................#
#.................@..................#
######################################
`

const names = (Object.keys(foes) as FoeName[]).filter((name) => {
  const { isBoss }: FoeKind = foes[name]
  return !isBoss
})
const reigning = Object.keys(champions) as FoeName[]

const meet = (name: FoeName) => {
  const run = runIn(ROOM)
  const foe = createFoe(name, 50, run.hero.x + awayFor(name), run.hero.y)
  if (name === "vespergilt") {
    const kept = [{ hero: "bellguard", name: "Wren", gold: 500 } as const]
    foe.hoard = { ...NO_HOARD, gold: 1000, kept, cunning: 6 }
    run.hunter = null
  }
  run.rooms[run.at].foes = [foe]
  return { run, foe }
}

/** What goes by the hero. What only falls down is seen over its head before. */
const speedOf = ({ vx, vy, gravity }: Shot) =>
  gravity > 0 ? Math.abs(vx) : Math.hypot(vx, vy)
const isInAir = ({ vx, vy, isDown }: Shot) => !isDown && (vx !== 0 || vy !== 0)

/** Plays on with a hero that nothing hurts, and finds out how this foe attacks. */
const watch = (run: Run, foe: Foe) => {
  const warned: { attack: string; steps: number; isAgain: boolean }[] = []
  let steps = 0
  let isAgain = false
  let fastest = 0
  let most = 0
  for (let i = 0; i < WATCHED; i += 1) {
    Object.assign(run.hero, { safeSteps: 100, health: 50 })
    const { health } = foe
    const before = foe.mood
    play(run, provoke(foe, i), 1)
    foe.health = health
    if (foe.mood === "windup") {
      if (before !== "windup") {
        steps = 0
        isAgain = before === "strike"
      }
      steps += 1
    }
    if (foe.mood === "strike" && before === "windup")
      warned.push({ attack: foe.attack, steps, isAgain })
    const shots = run.shots.filter((shot) => !shot.isFriendly && isInAir(shot))
    fastest = Math.max(fastest, ...shots.map(speedOf))
    most = Math.max(most, shots.length)
  }
  return { warned, fastest, most }
}

/** Every attack that came too soon, by its name. */
const hasty = ({ warned }: ReturnType<typeof watch>) => [
  ...new Set(
    warned
      .filter(
        ({ steps, isAgain }) =>
          steps < (isAgain ? SHORTEST_AGAIN : SHORTEST) - 1,
      )
      .map(({ attack, steps }) => `${attack} after ${steps} steps`),
  ),
]

const isCalm = (seen: ReturnType<typeof watch>) => {
  expect(seen.warned.length).toBeGreaterThan(0)
  expect(hasty(seen)).toEqual([])
  expect(seen.fastest).toBeLessThanOrEqual(FASTEST)
  expect(seen.most).toBeLessThanOrEqual(MOST_IN_AIR)
}

describe("there is time to see and to answer what comes", () => {
  it.each(names)("from a %s", (name) => {
    const { run, foe } = meet(name)
    isCalm(watch(run, foe))
  })

  it.each(reigning)("from the champion of the kind %s", (name) => {
    const { run, foe } = meetChampion(name)
    isCalm(watch(run, foe))
  })
})
