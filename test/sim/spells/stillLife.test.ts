import { expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { play, playUntil } from "@/test/sim/play"
import {
  cast,
  deedsOf,
  EMPTY,
  foeOf,
  HALL,
  holding,
  lostBy,
  thingsOf,
} from "./cast"

const isHeld = (run: Run) => foeOf(run).heldSteps > 0

const framed = () => {
  const run = holding("stillLife")
  foeOf(run).x = run.hero.x + 4 * CELL
  const events = cast(run)
  events.push(...playUntil(run, isHeld))
  return { run, foe: foeOf(run), events }
}

it("flies ahead, and holds the first foe that it meets quite still", () => {
  const { run, foe, events } = framed()
  expect(deedsOf(events)).toContain("struck")
  Object.assign(foe, { mood: "strike", moodSteps: 0, facing: -1 })
  const { x, y } = foe
  play(run, {}, 30)
  expect(foe).toMatchObject({ x, y, mood: "strike", moodSteps: 0 })
})

it("breaks off what a foe was about to do", () => {
  const run = holding("stillLife")
  const foe = foeOf(run)
  Object.assign(foe, { mood: "windup", moodSteps: -1000 })
  foe.x = run.hero.x + 4 * CELL
  cast(run)
  playUntil(run, isHeld)
  expect(foe.mood).toBe("idle")
})

it("makes a foe harmless, and lets blows through", () => {
  const { run, foe } = framed()
  run.hero.x = foe.x - run.stats.reach / 2
  const { health } = run.hero
  play(run, { attack: true }, 1)
  playUntil(run, ({ hero }) => hero.move === "free")
  expect(run.hero.health).toBe(health)
  expect(lostBy(run)).toBeGreaterThan(0)
  expect(isHeld(run)).toBe(true)
})

it("lets go in the end, and the last blow sends the foe flying then", () => {
  const { run, foe } = framed()
  run.hero.x = foe.x - run.stats.reach / 2
  const { x } = foe
  playUntil(run, () => foe.heldSteps < 20)
  play(run, { attack: true }, 1)
  playUntil(run, () => !isHeld(run))
  run.hero.x -= 3 * CELL
  play(run, {}, 10)
  expect(foe.x).toBeGreaterThan(x)
  expect(thingsOf(run, "held")).toEqual([])
})

it("opens the guard of a foe that has one", () => {
  const run = holding("stillLife", HALL.replace("c", "."))
  const foe = createFoe("buttress", 5, run.hero.x + 3 * CELL, run.hero.y)
  Object.assign(foe, { mood: "rest", moodSteps: -100_000, facing: -1 })
  run.rooms[run.at].foes = [foe]
  cast(run)
  playUntil(run, isHeld)
  const { health } = foe
  run.hero.x = foe.x - run.stats.reach / 2
  play(run, { attack: true }, 1)
  playUntil(run, ({ hero }) => hero.move === "free")
  expect(foe.health).toBeLessThan(health)
})

it("holds the boss for a much shorter time", () => {
  const stepsHeld = (kind: "candleback" | "tollcrab") => {
    const run = holding("stillLife", EMPTY)
    const foe = createFoe(kind, 5, run.hero.x + 5 * CELL, run.hero.y)
    foe.moodSteps = -100_000
    run.rooms[run.at].foes = [foe]
    cast(run)
    playUntil(run, isHeld)
    const from = run.step
    playUntil(run, () => !isHeld(run))
    return run.step - from
  }
  expect(stepsHeld("tollcrab")).toBeLessThan(stepsHeld("candleback") / 2)
})

it("only breaks the ward of a foe that has one", () => {
  const run = holding("stillLife")
  foeOf(run).x = run.hero.x + 4 * CELL
  foeOf(run).isWarded = true
  cast(run)
  playUntil(run, ({ conjured }) => conjured.length === 0)
  expect(foeOf(run)).toMatchObject({ isWarded: false, heldSteps: 0 })
})

it("can be aimed up", () => {
  const run = holding("stillLife", EMPTY)
  cast(run, { right: true, up: true })
  const [frame] = thingsOf(run, "frame")
  const { y } = frame
  play(run, {}, 5)
  expect(frame.y).toBeLessThan(y)
})
