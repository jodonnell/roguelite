import { describe, expect, it } from "vitest"
import { boxOf, overlaps } from "@/src/sim/body"
import type { FoeName } from "@/src/sim/foes"
import { type Foe, setMood } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { makeRoom } from "@/src/sim/elbowRoom"
import { foesOf } from "./look"
import { play, runIn } from "./play"

const HALL = `
################################################
#..............................................#
#..............................................#
#..............................................#
#..............................................#
#..............................................#
#..............................................#
#..@...........................................#
################################################
`
/** Long enough for the slowest to get out of the widest. */
const A_WHILE = 400

const roomWith = (...names: readonly FoeName[]) => {
  const run = runIn(HALL)
  const foes = names.map((name, i) => {
    const foe = createFoe(name, i, 14 * CELL + i * 20, run.hero.y)
    foe.isGrounded = true
    return foe
  })
  run.rooms[run.at].foes = foes
  return { run, foes }
}

/** Nobody does anything but make room. */
const wait = (run: Run, steps = A_WHILE) => {
  for (let i = 0; i < steps; i += 1) makeRoom(run)
}

const areApart = (a: Foe, b: Foe) => {
  const [one, other] = [boxOf(a), boxOf(b)]
  const wide = Math.min(a.width, b.width)
  const x = Math.min(one.right, other.right) - Math.max(one.left, other.left)
  const y = Math.min(one.bottom, other.bottom) - Math.max(one.top, other.top)
  return x < wide / 4 || y < wide / 4
}

describe("foes that stand in each other", () => {
  it("go apart while they wait, on the floor and in the air", () => {
    for (const [one, other] of [
      ["lonesole", "tapewyrm"],
      ["battledore", "battledore"],
      ["battledore", "lonesole"],
      ["omnibus", "rubric"],
      ["rubric", "alphabite"],
    ] as const) {
      const { run, foes } = roomWith(one, other)
      expect(areApart(foes[0], foes[1])).toBe(false)
      wait(run)
      expect(areApart(foes[0], foes[1]), `${one}, ${other}`).toBe(true)
    }
  })

  it("stay in a heap if all of them are small, as they hide nobody", () => {
    const { run, foes } = roomWith("alphabite", "alphabite")
    const places = foes.map(({ x }) => x)
    wait(run)
    expect(foes.map(({ x }) => x)).toEqual(places)
  })

  it("leave whoever attacks where it is", () => {
    const { run, foes } = roomWith("tapewyrm", "lonesole")
    const [worm, boot] = foes
    setMood(worm, "windup")
    const { x } = worm
    wait(run)
    expect(worm.x).toBe(x)
    expect(areApart(worm, boot)).toBe(true)
  })

  it("don't wake who sleeps in a heap, and go round it", () => {
    const { run, foes } = roomWith("fortywink", "tapewyrm")
    const [pillow, worm] = foes
    const { x } = pillow
    wait(run)
    expect(pillow.x).toBe(x)
    expect(areApart(pillow, worm)).toBe(true)
  })

  it("don't push each other off a ledge", () => {
    const run = runIn(`
################
#..............#
#..............#
#..............#
#..............#
#..............#
#.....----.....#
#..............#
#.@............#
################
`)
    const foes = [0, 1].map((i) =>
      createFoe("lonesole", i, (8 + i * 0.5) * CELL, 6 * CELL),
    )
    for (const foe of foes) foe.isGrounded = true
    run.rooms[run.at].foes = foes
    play(run, {}, 1)
    wait(run)
    for (const { y } of foes) expect(y).toBe(6 * CELL)
  })

  it("get out from between two others", () => {
    const { run, foes } = roomWith("rubric", "alphabite", "rubric")
    const [left, foe, right] = foes
    for (const one of [left, right]) setMood(one, "rest")
    left.x = foe.x - foe.width
    right.x = foe.x + foe.width
    wait(run)
    for (const one of [left, right]) expect(areApart(foe, one)).toBe(true)
  })

  it("seldom wind up in somebody else, but still attack", () => {
    const run = runIn(HALL)
    run.hero.safeSteps = 1e6
    const crowd = [
      ["circumspect", 8],
      ["rubric", 11],
      ["slipsmith", 13],
    ] as const
    run.rooms[run.at].foes = crowd.map(([name, away], i) =>
      createFoe(name, i, run.hero.x + away * CELL, run.hero.y),
    )
    const struck = new Set<FoeName>()
    let hidden = 0
    for (let step = 0; step < 1200; step += 1) {
      play(run, {}, 1)
      const all = foesOf(run)
      const isHidden = all.some(
        (foe) =>
          foe.mood === "windup" &&
          all.some((one) => one !== foe && overlaps(boxOf(foe), boxOf(one))),
      )
      if (isHidden) hidden += 1
      for (const { mood, kind } of all) if (mood === "strike") struck.add(kind)
    }
    expect(hidden).toBeLessThan(60)
    // The third is too far away.
    expect([...struck]).toEqual(
      expect.arrayContaining(["circumspect", "rubric"]),
    )
  })
})
