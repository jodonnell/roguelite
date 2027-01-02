import { describe, expect, it } from "vitest"
import type { Box } from "@/src/sim/body"
import { type Foe, setMood } from "@/src/sim/foes/foe"
import {
  beatOf,
  beatsOf,
  LAST_SIGN,
  WARNS,
  warningOf,
} from "@/src/sim/foes/tollcrabBeats"
import { clawsOf, partsOf } from "@/src/sim/foes/tollcrabClaws"
import { CELL } from "@/src/sim/grid"
import { boxesOf } from "@/src/sim/stepFoes"
import { atBoss, play, playUntil } from "../play"

const ALL = Object.keys(WARNS) as (keyof typeof WARNS)[]

/** The boss begins this in the middle of its hall, and the hero can't be hurt. */
const begin = (attack: string, cracks = 0) => {
  const run = atBoss("bellChamber")
  const [foe] = run.rooms[run.at].foes
  playUntil(run, () => foe.isGrounded)
  foe.x = 20 * CELL
  run.hero.x = 8 * CELL
  run.hero.safeSteps = 10_000
  Object.assign(foe, { attack, cracks, vx: 0 })
  setMood(foe, "windup")
  return { run, foe }
}
const topOf = (boxes: readonly Box[]) =>
  Math.min(...boxes.map(({ top }) => top))

describe("the beats of the tollcrab", () => {
  it.each(ALL)("come one after the other before it lets go: %s", (attack) => {
    for (const cracks of [0, 1, 2]) {
      const foe = { attack, cracks, moodSteps: 0 } as Foe
      const seen = new Set<string>()
      for (; foe.moodSteps < warningOf(foe); foe.moodSteps += 1) {
        seen.add(beatOf(foe))
      }
      expect([...seen]).toEqual(["starts", "gathers", "holds", "last"])
    }
  })

  it.each(["toll", "scuttle", "clapper", "peal"])(
    "end with a last sign that is just as long each time: %s",
    (attack) => {
      for (const cracks of [0, 1]) {
        const { run, foe } = begin(attack, cracks)
        const { last } = beatsOf(foe)
        playUntil(run, () => foe.moodSteps === last)
        const since = run.step
        playUntil(run, () => foe.mood !== "windup")
        expect(run.step - since).toBe(LAST_SIGN)
      }
    },
  )
})

describe("the claws of the tollcrab", () => {
  it.each(["toll", "scuttle", "clap", "peal", "guest"])(
    "go on from where they are, and never jump: %s",
    (attack) => {
      const { run, foe } = begin(attack)
      const middles = () =>
        clawsOf(foe).map(({ box }) => ({
          x: (box.left + box.right) / 2 - foe.x,
          y: (box.top + box.bottom) / 2 - foe.y,
        }))
      play(run, {}, 1)
      let was = middles()
      let farthest = 0
      const isOver = () => foe.mood === "idle" && foe.moodSteps > 20
      for (let i = 0; i < 600 && !isOver(); i += 1) {
        const { facing, mood } = foe
        play(run, {}, 1)
        const now = middles()
        if (foe.facing === facing && foe.mood !== "strike" && mood !== "strike")
          now.forEach(({ x, y }, which) => {
            const far = Math.hypot(x - was[which].x, y - was[which].y)
            farthest = Math.max(farthest, far)
          })
        was = now
      }
      // That is as fast as they go while nothing is thrown or struck.
      expect(farthest).toBeGreaterThan(0)
      expect(farthest).toBeLessThan(CELL)
    },
  )
})

describe("the bell that the tollcrab heaves up", () => {
  it("can be hit up there, and hurts nobody until it comes down", () => {
    const { run, foe } = begin("toll")
    const low = topOf(boxesOf(foe))
    playUntil(run, () => beatOf(foe) === "last")
    expect(topOf(boxesOf(foe))).toBeLessThan(low - CELL)
    expect(partsOf(foe).some(({ hurts }) => hurts)).toBe(false)
  })

  it("isn't up there any more once it has beaten the floor with it", () => {
    const { run, foe } = begin("toll")
    const low = topOf(boxesOf(foe))
    playUntil(run, () => foe.mood === "rest")
    expect(topOf(boxesOf(foe))).toBeGreaterThanOrEqual(low)
  })
})
