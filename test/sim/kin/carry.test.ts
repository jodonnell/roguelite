import { describe, expect, it } from "vitest"
import { boxOf } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import type { Heir } from "@/src/sim/heirs"
import { hurtHero } from "@/src/sim/hurt"
import { placeKin } from "@/src/sim/kin"
import type { Kin } from "@/src/sim/kin/kin"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { newRun, play, playUntil } from "../play"

const ODALYS: Heir = {
  name: "Odalys Pepperpot",
  hero: "grandmother",
  quirk: "storyteller",
}
const BARNABY: Heir = {
  name: "Barnaby Underbell",
  hero: "bellguard",
  quirk: "storyteller",
}
const SECOND = 60

const kinOf = ({ kin }: Run): Kin => {
  if (!kin) throw new Error("There is no family")
  return kin
}

/** Both sit in the first room, right where the hero is, if that is wanted. */
const withSitters = (isNear = true): Run => {
  const run = newRun({ seed: 3 })
  const waiting = [ODALYS, BARNABY].map((heir) => ({ heir, hopes: 2 }))
  placeKin(run, { name: "piggyback", waiting, ready: [] })
  run.rooms[run.at].foes = []
  if (isNear)
    for (const sitter of kinOf(run).sitters) {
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
      const waiting = [{ heir: ODALYS, hopes: 2 }]
      placeKin(run, { name: "piggyback", waiting, ready: [] })
      const [sitter] = kinOf(run).sitters
      expect(sitter.room).toBe(run.at)
      expect(sitter.hero).not.toMatchObject({ x: run.hero.x, y: run.hero.y })
    }
  })

  it("has each climb on the shoulders of the one below", () => {
    const run = withSitters()
    playUntil(run, () => kinOf(run).riders.length === 2)
    play(run, {}, SECOND)
    const [low, high] = kinOf(run).riders.map((i) => kinOf(run).sitters[i].hero)
    expect(low.y).toBeLessThan(run.hero.y)
    expect(high.y).toBeLessThan(low.y)
  })

  it("has the first strike at who is behind the hero, and not at who is ahead", () => {
    const run = withSitters()
    kinOf(run).sitters.length = 1
    playUntil(run, () => kinOf(run).riders.length === 1)
    run.hero.facing = 1
    const behind = foeAt(run, -1)
    const ahead = foeAt(run, 1)
    play(run, {}, 3 * SECOND, () => behind.health < 500)
    expect(behind.health).toBeLessThan(500)
    expect(ahead.health).toBe(500)
  })

  it("has the second strike at who is ahead", () => {
    const run = withSitters()
    playUntil(run, () => kinOf(run).riders.length === 2)
    run.hero.facing = 1
    const ahead = foeAt(run, 1)
    play(run, {}, 3 * SECOND, () => ahead.health < 500)
    expect(ahead.health).toBeLessThan(500)
  })

  it("throws all of them off at a hit, and they can be picked up again", () => {
    const run = withSitters()
    playUntil(run, () => kinOf(run).riders.length === 2)
    run.hero.safeSteps = 0
    hurtHero(run, 1, run.hero.x + 10)
    play(run, {}, 30)
    expect(kinOf(run).riders).toHaveLength(0)
    playUntil(run, () =>
      kinOf(run).sitters.every(({ mood }) => mood === "sits"),
    )
    for (const { hero } of kinOf(run).sitters) {
      expect(hero.isGrounded).toBe(true)
      expect(boxOf(hero).bottom).toBeLessThan(
        run.rooms[run.at].grid.length * CELL,
      )
      Object.assign(hero, { x: run.hero.x, y: run.hero.y })
    }
    playUntil(run, () => kinOf(run).riders.length === 2)
  })

  it("leaves behind who wasn't picked up, and takes along who was", () => {
    const run = withSitters()
    kinOf(run).sitters[1].hero.x += 40 * CELL
    playUntil(run, () => kinOf(run).riders.length === 1)
    const next = newRun({ seed: 4 })
    placeKin(next, undefined, kinOf(run))
    expect(kinOf(next).sitters.map(({ heir }) => heir.name)).toEqual([
      ODALYS.name,
    ])
    expect(kinOf(next).riders).toEqual([0])
  })
})
