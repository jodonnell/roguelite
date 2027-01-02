import { describe, expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import type { FoeName } from "@/src/sim/foes"
import { SCREEN_COLUMNS, SCREEN_ROWS, SCREEN_WIDTH } from "@/src/sim/grid"
import {
  isFoeInSight,
  isInSight,
  LOOKS_STEPS,
  USUAL_NEAR,
} from "@/src/sim/sight"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { foeOf, foesOf } from "./look"
import { newRun, play, runIn } from "./play"

/** A hall of two screens, with the hero at its left end. */
const WIDE = SCREEN_COLUMNS * 2
const HALL = [
  "#".repeat(WIDE),
  ...Array.from({ length: SCREEN_ROWS - 3 }, () => `#${".".repeat(WIDE - 2)}#`),
  `#....@${".".repeat(WIDE - 7)}#`,
  "#".repeat(WIDE),
].join("\n")

/** Nearer than all of these notice a hero from, and out of sight. */
const FAR = SCREEN_WIDTH - 1
const NEAR = 400

const meet = (kind: FoeName, away: number) => {
  const run = runIn(HALL)
  run.hero.safeSteps = 1e6
  foesOf(run).push(createFoe(kind, 1, run.hero.x + away, run.hero.y))
  return run
}
/** Puts the hero so far from the foe, as if it had run there. */
const goTo = (run: Run, away: number) => {
  run.hero.x = foeOf(run).x - away
}
/** For how many steps the foe is at ease, if it would begin at any time. */
const waitsFor = (run: Run, most: number) => {
  for (let step = 0; step < most; step += 1) {
    const foe = foeOf(run)
    if (foe.mood === "idle") foe.moodSteps = Math.max(foe.moodSteps, 500)
    play(run, {}, 1)
    if (foe.mood !== "idle") return step
  }
  return most
}
const LONG = 400
/** For how many steps it has been seen when it strikes, if it would begin at any time. */
const strikesAfter = (run: Run) => {
  let steps = waitsFor(run, LONG) + 1
  while (steps < LONG && foeOf(run).mood === "windup") {
    play(run, {}, 1)
    steps += 1
  }
  expect(foeOf(run).mood).toBe("strike")
  return steps
}

const KINDS: readonly FoeName[] = ["sloshpot", "biter", "candleback"]

describe.each(KINDS)("a %s", (kind) => {
  it("has been seen for a moment before it strikes, when the hero comes into sight", () => {
    const run = meet(kind, FAR)
    play(run, {}, 1)
    expect(isInSight(foeOf(run), run)).toBe(false)
    goTo(run, NEAR)
    expect(strikesAfter(run)).toBeGreaterThanOrEqual(LOOKS_STEPS)
  })

  it("begins at once if it has been seen all along", () => {
    expect(waitsFor(meet(kind, NEAR), LONG)).toBeLessThan(LOOKS_STEPS)
  })

  it("gives up if the hero has gone out of sight before it strikes", () => {
    const run = meet(kind, NEAR)
    waitsFor(run, LONG)
    const foe = foeOf(run)
    expect(foe.mood).toBe("windup")
    const { strikes } = foe
    for (let step = 0; step < LONG; step += 1) {
      goTo(run, FAR)
      play(run, {}, 1)
      expect(foe.mood).not.toBe("strike")
    }
    expect(foe.mood).toBe("idle")
    expect(foe.strikes).toBe(strikes)
    expect(run.shots).toEqual([])
  })
})

describe("a large foe", () => {
  /** Whether it is, so much lower than the hero. */
  const seenAt = (kind: FoeName, high: number) => {
    const run = runIn(
      HALL.replace(
        /\n/,
        `\n${`#${".".repeat(WIDE - 2)}#\n`.repeat(SCREEN_ROWS)}`,
      ),
    )
    run.near = USUAL_NEAR
    const foe = createFoe(kind, 1, run.hero.x, run.hero.y + high)
    return isFoeInSight(foe, run)
  }

  it("isn't in sight in the air while only its feet are", () => {
    const { height } = createFoe("dandelord", 1, 0, 0)
    const heights = Array.from({ length: 60 }, (_, i) => -i * 10)
    const highest = (kind: FoeName) =>
      Math.min(...heights.filter((high) => seenAt(kind, high)))
    expect(highest("dandelord")).toBeGreaterThan(
      highest("rodomontade") + height / 3,
    )
  })
})

describe("the foes of a room", () => {
  it("don't strike who has only just walked in", () => {
    const run = newRun()
    const room = run.rooms.findIndex(
      ({ foes }, i) => foes.length > 0 && i !== run.at && i !== run.castle.boss,
    )
    const { door } = run.castle.rooms[room].exits[0]
    const from = run.at
    enterRoom(run, room, door)
    // One that would begin at once stands right at the door, the next time.
    const { x, y } = run.hero
    run.rooms[room].foes = [createFoe("sloshpot", 1, x, y)]
    enterRoom(run, from, run.castle.rooms[from].exits[0].door)
    enterRoom(run, room, door)
    expect(strikesAfter(run)).toBeGreaterThanOrEqual(LOOKS_STEPS)
  })
})

describe("two that do something together", () => {
  /** Two beetles that are about to run at each other. */
  const meetTwo = () => {
    const run = meet("candleback", NEAR)
    const [lead] = foesOf(run)
    const mate = createFoe("candleback", 2, lead.x + 100, lead.y)
    foesOf(run).push(mate)
    lead.bond = { pair: "pincers", mate: 2, isLead: true, beat: 0 }
    mate.bond = { pair: "pincers", mate: 1, isLead: false, beat: 0 }
    lead.attack = mate.attack = "pincers"
    return run
  }

  it("do so where both are seen", () => {
    const run = meetTwo()
    const moods = new Set<string>()
    for (let step = 0; step < LONG; step += 1) {
      play(run, {}, 1)
      moods.add(foeOf(run).mood)
    }
    expect(moods).toContain("strike")
  })

  it("part if the hero has gone out of sight", () => {
    const run = meetTwo()
    while (foeOf(run).mood !== "windup") play(run, {}, 1)
    while (foeOf(run).bond) {
      goTo(run, FAR)
      play(run, {}, 1)
      for (const { mood } of foesOf(run)) expect(mood).not.toBe("strike")
    }
  })
})

describe("where the picture is nearer", () => {
  const seenFrom = (near: Run["near"]) => {
    const run = meet("sloshpot", 0)
    run.near = near
    const { x, y } = run.hero
    const isSeen = (aside: number) => isInSight({ x: x + aside, y }, run)
    return Array.from({ length: SCREEN_WIDTH }, (_, i) => i).findLast(isSeen)
  }

  it("is seen less far", () => {
    const all = ([0, 1, 2, 3] as const).map((near) => seenFrom(near) ?? 0)
    expect(all).toEqual(all.toSorted((a, b) => b - a))
    expect(new Set(all).size).toBe(all.length)
  })

  it("holds in a room of one screen too, but not in the hall of a lord", () => {
    const run = newRun()
    const room = run.rooms.findIndex(
      ({ grid }, at) =>
        grid[0].length === SCREEN_COLUMNS &&
        at !== run.castle.boss &&
        at !== run.castle.lodger,
    )
    const sees = (near: Run["near"]) => {
      run.near = near
      return isInSight({ x: run.hero.x + FAR, y: run.hero.y }, run)
    }
    run.at = room
    expect([sees(0), sees(2)]).toEqual([true, false])
    run.at = run.castle.boss
    expect([sees(0), sees(2)]).toEqual([true, true])
  })
})
