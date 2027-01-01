import { describe, expect, it } from "vitest"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { wayOfLight } from "@/src/sim/heroes/styles/foxglove"
import { NO_INPUT } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import { newRun } from "./play"

const NAMES = Object.keys(heroes) as HeroName[]
const RIGHT = { ...NO_INPUT, right: true }

/** Runs to the right for a while, on the ground. */
const running = (hero: HeroName) => {
  const run = newRun({ ringer: { name: "Wren", hero, quirk: "storyteller" } })
  for (const { foes } of run.rooms) foes.length = 0
  for (let i = 0; i < 20; i += 1) stepRun(run, RIGHT)
  return run
}

describe.each(NAMES)("a %s who aims with a mouse", (name) => {
  it("strikes to that side, whichever way it runs", () => {
    const run = running(name)
    stepRun(run, { ...RIGHT, attack: true }, -1)
    expect(run.hero.facing).toBe(-1)
    expect(run.hero.vx).toBeGreaterThan(0)
  })

  it("strikes the way it runs without one", () => {
    const run = running(name)
    stepRun(run, { ...RIGHT, attack: true })
    expect(run.hero.facing).toBe(1)
  })

  it("looks where it runs again after that", () => {
    const run = running(name)
    stepRun(run, RIGHT, -1)
    stepRun(run, RIGHT)
    expect(run.hero.facing).toBe(1)
  })
})

it("dashes the way it runs, not where the mouse is", () => {
  const run = running("bellguard")
  stepRun(run, { ...RIGHT, dash: true }, -1)
  expect(run.hero.move).toBe("dash")
  expect(run.hero.facing).toBe(1)
})

it("throws light to that side, while she runs the other way", () => {
  const run = running("foxglove")
  const { grid } = run.rooms[run.at]
  stepRun(run, { ...RIGHT, attack: true }, -1)
  expect(wayOfLight(run.hero, grid)).toEqual({ x: -1, y: 0 })
  stepRun(run, { ...RIGHT, up: true, attack: true }, -1)
  expect(wayOfLight(run.hero, grid).x).toBeLessThan(0)
})
