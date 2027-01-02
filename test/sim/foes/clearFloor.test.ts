import { expect, it } from "vitest"
import { crown } from "@/src/sim/champions/crown"
import { type FoeName, foes } from "@/src/sim/foes"
import { CELL, cellAt, isStoneAt, isThin } from "@/src/sim/grid"
import { NO_INPUT } from "@/src/sim/input"
import { lordNames, lords } from "@/src/sim/lords"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { stepRun } from "@/src/sim/run"
import type { Shot } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { createFoe, kindOf } from "@/src/sim/stepFoes"
import { atBoss, runIn } from "../play"
import { awayFor, provoke } from "./provoked"

/*
 * An attack strikes and is gone: nothing that an enemy does leaves ground behind that
 * hurts. What runs along the floor may hurt, and so may what has just come down, for a
 * moment. What has come down and harms nobody may stay.
 */

const MOMENT = STEPS_PER_SECOND / 2
/** In another place than this, it is no longer the same ground. */
const PLACE = 24

const isOnFloor = ({ rooms, at }: Run, { x, y }: Shot) => {
  const { grid } = rooms[at]
  const below = y + CELL / 8
  const cell = cellAt(grid, Math.floor(x / CELL), Math.floor(below / CELL))
  return isStoneAt(grid, x, below) || isThin(cell)
}

/** Watches the floor, and tells what has hurt in one place for longer than a moment. */
const watchFloor = () => {
  let hot = new Map<string, number>()
  const wrong = new Set<string>()
  const look = (run: Run) => {
    const now = new Map<string, number>()
    for (const shot of run.shots) {
      const { look: what, x, age, waits = 0, damage, isFriendly, isDown } = shot
      if (isFriendly || isDown || damage === 0 || age <= waits) continue
      if (!isOnFloor(run, shot)) continue
      const place = `${what} ${Math.round(x / PLACE)}`
      now.set(place, (hot.get(place) ?? 0) + 1)
      if ((now.get(place) ?? 0) > MOMENT) wrong.add(what)
    }
    hot = now
  }
  return { look, wrong }
}

const HALL = [
  "#".repeat(32),
  ...Array.from({ length: 11 }, () => `#${".".repeat(30)}#`),
  `#......@${".".repeat(23)}#`,
  "#".repeat(32),
].join("\n")

/** What stays of what a foe does to somebody who only provokes it. */
const leaves = (run: Run, foe: ReturnType<typeof createFoe>, steps: number) => {
  const { look, wrong } = watchFloor()
  const { foes: all } = run.rooms[run.at]
  all.push(foe)
  for (let i = 0; i < steps; i += 1) {
    Object.assign(run.hero, { health: run.stats.health, safeSteps: 2 })
    stepRun(run, { ...NO_INPUT, ...provoke(foe, run.step) })
    look(run)
  }
  return [...wrong]
}

/** Its weeds are still to follow this rule: take it out of here then. */
const LATER: readonly FoeName[] = ["dandelord"]

const common = (Object.keys(foes) as FoeName[]).filter(
  (name) => !kindOf(name).isBoss,
)

it.each(common)("%s leaves nothing behind that hurts", (name) => {
  for (const isChampion of LATER.includes(name) ? [false] : [false, true]) {
    for (const alight of [0, 300]) {
      const run = runIn(HALL)
      const x = run.hero.x + awayFor(name)
      const foe = createFoe(name, 7, x, run.hero.y)
      foe.facing = -1
      if (isChampion) crown(foe)
      foe.alight = alight
      expect(leaves(run, foe, 20 * STEPS_PER_SECOND)).toEqual([])
    }
  }
})

const halls = [...new Set(lordNames.map((name) => lords[name].hall))]
/** So long in each third of a fight. */
const THIRD = 25 * STEPS_PER_SECOND

it.each(halls)("whoever is in %s leaves nothing behind that hurts", (hall) => {
  const run = atBoss(hall)
  const { look, wrong } = watchFloor()
  const { foes: here } = run.rooms[run.at]
  const whole = here.map(({ health }) => health)
  for (const part of [1, 0.6, 0.3]) {
    here.forEach(
      (foe, i) => (foe.health = Math.min(foe.health, whole[i] * part)),
    )
    for (let i = 0; i < THIRD; i += 1) {
      Object.assign(run.hero, { health: run.stats.health, safeSteps: 2 })
      stepRun(run, NO_INPUT)
      look(run)
    }
  }
  expect([...wrong]).toEqual([])
})
