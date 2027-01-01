import { describe, expect, it } from "vitest"
import { boxOf } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import type { Ringer } from "@/src/sim/ringers"
import { hurtHero } from "@/src/sim/hurt"
import { placeFellows } from "@/src/sim/fellows"
import type { Fellows } from "@/src/sim/fellows/fellows"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { newRun, play, playUntil } from "../play"

const ODALYS: Ringer = {
  name: "Odalys Pepperpot",
  hero: "grandmother",
  quirk: "storyteller",
}
const BARNABY: Ringer = {
  name: "Barnaby Underbell",
  hero: "bellguard",
  quirk: "storyteller",
}
const SECOND = 60

const fellowsOf = ({ fellows }: Run): Fellows => {
  if (!fellows) throw new Error("There is no family")
  return fellows
}

/** Both sit in the first room, right where the hero is, if that is wanted. */
const withSitters = (isNear = true): Run => {
  const run = newRun({ seed: 3 })
  const waiting = [ODALYS, BARNABY].map((ringer) => ({ ringer, hopes: 2 }))
  placeFellows(run, { name: "piggyback", waiting, ready: [] })
  run.rooms[run.at].foes = []
  if (isNear)
    for (const sitter of fellowsOf(run).sitters) {
      sitter.room = run.at
      Object.assign(sitter.hero, { x: run.hero.x, y: run.hero.y })
    }
  return run
}

const foeAt = (run: Run, side: 1 | -1) => {
  const foe = createFoe(
    "sloshpot",
    900 + side,
    run.hero.x + side * 2.5 * CELL,
    run.hero.y,
  )
  Object.assign(foe, { health: 500, stunSteps: 1000 })
  run.rooms[run.at].foes.push(foe)
  return foe
}

describe("carrying home who fell", () => {
  it("has the last that fell sit in the first room, in sight", () => {
    for (let seed = 1; seed < 20; seed += 1) {
      const run = newRun({ seed })
      const waiting = [{ ringer: ODALYS, hopes: 2 }]
      placeFellows(run, { name: "piggyback", waiting, ready: [] })
      const [sitter] = fellowsOf(run).sitters
      expect(sitter.room).toBe(run.at)
      expect(sitter.hero).not.toMatchObject({ x: run.hero.x, y: run.hero.y })
    }
  })

  it("has each climb on the shoulders of the one below", () => {
    const run = withSitters()
    playUntil(run, () => fellowsOf(run).riders.length === 2)
    play(run, {}, SECOND)
    const [low, high] = fellowsOf(run).riders.map(
      (i) => fellowsOf(run).sitters[i].hero,
    )
    expect(low.y).toBeLessThan(run.hero.y)
    expect(high.y).toBeLessThan(low.y)
  })

  it("has the first strike at who is behind the hero, and not at who is ahead", () => {
    const run = withSitters()
    fellowsOf(run).sitters.length = 1
    playUntil(run, () => fellowsOf(run).riders.length === 1)
    run.hero.facing = 1
    const behind = foeAt(run, -1)
    const ahead = foeAt(run, 1)
    play(run, {}, 3 * SECOND, () => behind.health < 500)
    expect(behind.health).toBeLessThan(500)
    expect(ahead.health).toBe(500)
  })

  it("has the second strike at who is ahead", () => {
    const run = withSitters()
    playUntil(run, () => fellowsOf(run).riders.length === 2)
    run.hero.facing = 1
    const ahead = foeAt(run, 1)
    play(run, {}, 3 * SECOND, () => ahead.health < 500)
    expect(ahead.health).toBeLessThan(500)
  })

  it("throws all of them off at a hit, and they can be picked up again", () => {
    const run = withSitters()
    playUntil(run, () => fellowsOf(run).riders.length === 2)
    run.hero.safeSteps = 0
    hurtHero(run, 1, run.hero.x + 10)
    play(run, {}, 30)
    expect(fellowsOf(run).riders).toHaveLength(0)
    playUntil(run, () =>
      fellowsOf(run).sitters.every(({ mood }) => mood === "sits"),
    )
    for (const { hero } of fellowsOf(run).sitters) {
      expect(hero.isGrounded).toBe(true)
      expect(boxOf(hero).bottom).toBeLessThan(
        run.rooms[run.at].grid.length * CELL,
      )
      Object.assign(hero, { x: run.hero.x, y: run.hero.y })
    }
    playUntil(run, () => fellowsOf(run).riders.length === 2)
  })

  it("leaves behind who wasn't picked up, and takes along who was", () => {
    const run = withSitters()
    fellowsOf(run).sitters[1].hero.x += 40 * CELL
    playUntil(run, () => fellowsOf(run).riders.length === 1)
    const next = newRun({ seed: 4 })
    placeFellows(next, undefined, fellowsOf(run))
    expect(fellowsOf(next).sitters.map(({ ringer }) => ringer.name)).toEqual([
      ODALYS.name,
    ])
    expect(fellowsOf(next).riders).toEqual([0])
  })
})
