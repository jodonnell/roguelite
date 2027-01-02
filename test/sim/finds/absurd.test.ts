import { LAST_PART } from "@/src/sim/parts"
import { describe, expect, it } from "vitest"
import type { FoeName } from "@/src/sim/foes"
import { type FindName, findNames, findOf } from "@/src/sim/finds"
import { NO_INPUT } from "@/src/sim/input"
import { draw, type Keeper, seedRandom } from "@/src/sim/random"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { play } from "../play"
import { fieldWith, putFoe } from "./field"

/*
 * No finds together may freeze the game, last for ever or keep the hero from ever
 * being hurt. Each pair is played by somebody who presses keys at random.
 */

/** What changes a knack does nothing here, as nobody has one. */
const PLAIN = findNames.filter((name) => !findOf(name).hero)
const PAIRS = PLAIN.flatMap((first, i) =>
  PLAIN.slice(i + 1).map((second): FindName[] => [first, second]),
)
const FOES: readonly FoeName[] = ["biter", "candleback", "omnibus", "sloshpot"]
const FIGHT_STEPS = 500

/** Fights as wildly as it can, with ever new foes, jars, gold and cakes. */
const fight = (run: Run, steps: number) => {
  const keeper: Keeper = { random: seedRandom(7) }
  const room = run.rooms[run.at]
  let mostThings = 0
  let frozen = 0
  for (let i = 0; i < steps; i += 1) {
    if (room.foes.length < 3) {
      const kind = FOES[draw(keeper, FOES.length)]
      const away = draw(keeper, 900) - 450
      putFoe(run, away, { kind, health: 25, isStill: false })
    }
    if (room.props.length < 2) {
      const x = run.hero.x + 90
      room.props.push({ kind: "jar", id: 5000 + i, x, y: 540, hits: 1 })
    }
    const press = (odds: number) => draw(keeper, odds) === 0
    const isRight = draw(keeper, 60) < 30
    frozen += run.freeze > 0 ? 1 : 0
    stepRun(run, {
      ...NO_INPUT,
      right: isRight,
      left: !isRight,
      attack: press(2),
      jump: press(3),
      dash: press(4),
      down: press(3),
    })
    mostThings = Math.max(mostThings, run.finds.things.length)
  }
  return { mostThings, frozen: frozen / steps }
}
/** For how many steps the hero lasts beside somebody who never stops to strike. */
const lastsFor = (run: Run, most: number) => {
  run.hero.safeSteps = 0
  // Whoever has found so much is far in, where they hit harder.
  run.part = LAST_PART
  let steps = 0
  while (!run.ending && steps < most) {
    const { foes } = run.rooms[run.at]
    if (foes.length < 2) putFoe(run, 0, { health: 10_000 })
    // As long as one is left far away, the room isn't won again and again.
    foes[foes.length - 1].health = 10_000
    const { x, y } = run.hero
    Object.assign(foes[0], { x, y, mood: "strike", moodSteps: 1, attack: "" })
    play(run, { attack: steps % 2 === 0, dash: steps % 9 === 0 }, 1)
    steps += 1
  }
  return steps
}

/**
 * For how many steps the hero lasts against somebody alive who can't be felled, if it
 * only turns to them and strikes. They do harm in their own strikes alone, so a find
 * that stops all of those would make the hero safe for ever.
 */
const fightsOnFor = (run: Run, most: number) => {
  const { foes } = run.rooms[run.at]
  run.hero.safeSteps = 0
  // No biter lives in the first part, where hits take the least.
  run.part = 1
  let steps = 0
  for (; !run.ending && steps < most; steps += 1) {
    if (foes.length < 2) putFoe(run, 200, { kind: "biter", isStill: false })
    for (const foe of foes) foe.health = 10_000
    const isTurning = steps % 40 < 4
    const isRight = foes[0].x > run.hero.x
    const way = { right: isTurning && isRight, left: isTurning && !isRight }
    play(run, { ...way, attack: steps % 12 < 3 }, 1)
  }
  return steps
}
const alone = lastsFor(fieldWith([]), 10_000)

const check = (names: readonly FindName[], longer = 5, most = 80) => {
  const run = fieldWith(names)
  const { mostThings, frozen } = fight(run, FIGHT_STEPS)
  expect(run.step).toBeGreaterThan(FIGHT_STEPS / 4)
  expect(frozen).toBeLessThan(0.75)
  expect(mostThings).toBeLessThan(most)
  expect(Number.isFinite(run.gold + run.hero.health)).toBe(true)
  expect(run.gold).toBeGreaterThanOrEqual(0)

  // It all comes to rest, but for what only goes along with the hero.
  run.rooms[run.at].foes = []
  run.hero.health = run.stats.health
  const passing = () =>
    run.finds.things.filter(
      ({ find, lasts }) => lasts !== Infinity && !findOf(find).comesAlong,
    )
  play(run, {}, Math.max(400, ...passing().map(({ lasts }) => lasts)))
  expect(passing()).toHaveLength(0)
  expect(run.finds.things.length).toBeLessThanOrEqual(6)

  const steps = lastsFor(fieldWith(names), alone * longer)
  expect(steps).toBeLessThan(alone * longer)
}

describe("every find", () => {
  it.each(findNames)("%s has a name, a line and plain words", (name) => {
    const { name: title, line, does, more = "" } = findOf(name)
    expect(title.length).toBeLessThan(32)
    expect(line.length).toBeLessThan(90)
    expect(does.split(" ").length).toBeLessThanOrEqual(8)
    expect(more.split(" ").length).toBeLessThanOrEqual(10)
  })

  it("has a name of its own", () => {
    const titles = findNames.map((name) => findOf(name).name)
    expect(new Set(titles).size).toBe(findNames.length)
  })

  it("does something by itself", () => {
    const plain = PLAIN.map(findOf).filter(
      ({ on, step, meets }) => !on && !step && !meets,
    )
    expect(plain).toHaveLength(0)
  })
})

describe("a find alone", () => {
  const most = 5 * fightsOnFor(fieldWith([]), 10_000)

  it.each(PLAIN)("%s keeps no biter from ever hurting its hero", (name) => {
    expect(fightsOnFor(fieldWith([name]), most)).toBeLessThan(most)
  })
})

describe("two finds together", () => {
  it.each(PAIRS)("%s and %s do nothing absurd", (...names) => {
    check(names)
  })
})

describe("all finds together", () => {
  it("still make a game", () => {
    // Mostly there are about 55 things, and in one fight of forty over 80.
    check(PLAIN, 20, 100)
  })

  it("go the same way again with the same seed", () => {
    const again = () => {
      const run = fieldWith(findNames)
      fight(run, 200)
      const { hero, gold, random } = run
      return { x: hero.x, y: hero.y, health: hero.health, gold, random }
    }
    expect(again()).toEqual(again())
  })
})
