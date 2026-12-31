import { describe, expect, it } from "vitest"
import type { Shot, ShotLook } from "@/src/sim/shots"
import { launch } from "@/src/sim/shots"
import { sendBack } from "@/src/sim/shotWays"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { alone, putLord } from "./arena"

/* What champions throw, once the bell has sent it back. */

/** A bellguard with something in the air right before him, and who threw it. */
const facing = (look: ShotLook, more: Partial<Shot> = {}) => {
  const run = alone("bellguard")
  run.hero.safeSteps = 0
  const lord = putLord(run, "sloshpot", 6)
  lord.moodSteps = -10_000
  const { x, y } = run.hero
  const at = { x: x + 60, y: y - 30, vx: -7, vy: 0 }
  launch(run, { look, size: 40, damage: 16, gravity: 0.3, ...at })
  const [shot] = run.shots
  Object.assign(shot, more)
  return { run, lord, shot }
}
const ring = (run: Run, shot: Shot) => {
  const events = play(run, { spell: true }, 1)
  events.push(...playUntil(run, () => shot.isFriendly, { spell: true }, 9))
  return events
}
const isGone = (run: Run) => run.shots.length === 0

describe("Bottomless's ball in the ring of the bell", () => {
  it("goes back as hard as from a sword, and is sent back only once", () => {
    const { run, lord, shot } = facing("ball", { bounces: 5 })
    const events = ring(run, shot)
    const sword = facing("ball", { bounces: 5 })
    sendBack(sword.run, sword.shot)
    expect(shot.damage).toBe(sword.shot.damage)
    events.push(...playUntil(run, () => isGone(run)))
    expect(events.filter(({ type }) => type === "sentBack")).toHaveLength(1)
    expect(events.filter(({ type }) => type === "bounced")).toHaveLength(0)
    expect(10_000 - lord.health).toBe(shot.damage)
  })
})

describe("wax that the bell sends back", () => {
  it("leaves no fire that burns the hero", () => {
    const { run, shot } = facing("drop")
    ring(run, shot)
    // It comes down on the floor before it gets to anybody.
    Object.assign(shot, { seeks: false, vx: 6, vy: 9 })
    playUntil(run, () => !run.shots.includes(shot))
    expect(run.shots).toEqual([])
  })
})

describe("a gust that the bell sends back", () => {
  it("keeps to the floor, and gets to who sent it", () => {
    const { run, lord, shot } = facing("gust", { gravity: 0, y: 0 })
    shot.y = run.hero.y
    ring(run, shot)
    playUntil(run, () => {
      if (run.shots.includes(shot)) expect(shot.y).toBe(run.hero.y)
      return isGone(run)
    })
    expect(lord.health).toBeLessThan(10_000)
  })
})
