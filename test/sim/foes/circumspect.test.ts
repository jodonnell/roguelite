import { describe, expect, it } from "vitest"
import { boxOf, overlaps } from "@/src/sim/body"
import {
  FOOT,
  LAST_SIGN,
  legsOf,
  placeOn,
  STUCK_STEPS,
  TAPS,
  WINDUP_STEPS,
} from "@/src/sim/foes/circumspectLegs"
import { foes } from "@/src/sim/foes"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { play, playUntil, runIn } from "../play"

const ROOM = `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#........@.....A...............#
################################
`
const LOW = ROOM.split("\n")
  .filter((_, i) => i < 3 || i > 6)
  .join("\n")
const compassOf = (run: Run) => run.rooms[run.at].foes[0]
const mood = (run: Run) => compassOf(run).mood
const hasTapped = (run: Run) =>
  mood(run) === "windup" && compassOf(run).moodSteps > TAPS
/** What the hero of these runs has when nothing has hurt it. */
const bodyOf = (run: Run) => run.stats.health
const pointOf = (run: Run) => placeOn(compassOf(run), legsOf(compassOf(run)), 1)

/** It has taken its measure. Then the hero is so far from its needle, until it is down. */
const downWith = (cells: number) => {
  const run = runIn(ROOM)
  playUntil(run, () => hasTapped(run))
  const { x, facing } = compassOf(run)
  run.hero.x = x - facing * FOOT + facing * cells * CELL
  playUntil(run, () => mood(run) === "rest")
  return run
}

describe("the circumspect", () => {
  it("comes down on whoever stays where it has taken measure", () => {
    const run = runIn(ROOM)
    playUntil(run, () => mood(run) === "strike")
    expect(run.hero.health).toBe(bodyOf(run))
    playUntil(run, () => mood(run) === "rest")
    expect(run.hero.health).toBeLessThan(bodyOf(run))
  })

  it("does nothing to who has gone in to its foot, or away", () => {
    for (const cells of [1, 9]) {
      const run = downWith(cells)
      expect(run.hero.health).toBe(bodyOf(run))
    }
  })

  it("comes down where its pencil has tapped on the floor", () => {
    const run = runIn(ROOM)
    playUntil(run, () => hasTapped(run))
    const tapped = pointOf(run).x
    run.hero.x = compassOf(run).x
    playUntil(run, () => mood(run) === "rest")
    expect(Math.abs(pointOf(run).x - tapped)).toBeLessThan(CELL)
  })

  it("leaves nothing behind that hurts", () => {
    const run = downWith(1)
    const parts = foes.circumspect.parts?.(compassOf(run)) ?? []
    expect(parts.some(({ hurts }) => hurts)).toBe(false)
    play(run, { left: true }, 60)
    expect(run.hero.health).toBe(bodyOf(run))
  })

  it("is stuck then, and easy to hurt", () => {
    const harm = (run: Run) => {
      const foe = compassOf(run)
      const { health } = foe
      hurtFoe(run, foe, 2, 1)
      return health - foe.health
    }
    const usual = harm(runIn(ROOM))
    const run = downWith(1)
    const stuckAt = pointOf(run).x
    play(run, {}, STUCK_STEPS / 2)
    expect(pointOf(run).x).toBeCloseTo(stuckAt)
    expect(harm(run)).toBeGreaterThan(usual)
  })

  it("raises its leg behind it, over its own head, well before the blow", () => {
    const run = runIn(ROOM)
    playUntil(
      run,
      () =>
        mood(run) === "windup" &&
        compassOf(run).moodSteps === WINDUP_STEPS - LAST_SIGN,
    )
    const foe = compassOf(run)
    const { x, y } = pointOf(run)
    expect((x - foe.x) * foe.facing).toBeLessThan(-foe.width)
    expect(y).toBeLessThan(foe.y - foe.height / 2)
  })

  it("keeps its leg out of a low ceiling", () => {
    const run = runIn(LOW)
    playUntil(run, () => {
      const foe = compassOf(run)
      if (foe.mood !== "idle") expect(pointOf(run).y).toBeGreaterThan(CELL)
      return foe.mood === "rest"
    })
  })

  it("shows its whole leg before the blow under a low ceiling too", () => {
    const run = runIn(LOW)
    playUntil(
      run,
      () =>
        mood(run) === "windup" && compassOf(run).moodSteps === WINDUP_STEPS - 1,
    )
    expect(legsOf(compassOf(run)).long).toBeGreaterThan(0.9)
  })

  it("isn't stopped by a blow", () => {
    const run = runIn(ROOM)
    playUntil(run, () => hasTapped(run))
    hurtFoe(run, compassOf(run), 1, 1)
    playUntil(run, () => mood(run) !== "windup")
    expect(mood(run)).toBe("strike")
  })

  it("walks up to the hero, stride by stride", () => {
    const run = runIn(ROOM)
    compassOf(run).x += 5 * CELL
    const far = () => Math.abs(run.hero.x - compassOf(run).x)
    const before = far()
    playUntil(run, () => mood(run) === "windup")
    expect(far()).toBeLessThan(before - CELL)
  })

  it("hits its friends too, if they stand there", () => {
    const run = runIn(ROOM)
    playUntil(run, () => hasTapped(run))
    const { x, y } = pointOf(run)
    run.hero.x = compassOf(run).x
    const friend = createFoe("omnibus", 9, x, y)
    playUntil(run, () => mood(run) === "strike")
    run.rooms[run.at].foes.push(friend)
    playUntil(run, () => mood(run) === "rest")
    expect(friend.health).toBeLessThan(foes.omnibus.health)
  })

  it("can be hit at its head, wherever that is", () => {
    const run = downWith(1)
    const foe = compassOf(run)
    const head = placeOn(foe, legsOf(foe), 0)
    const spot = { left: head.x, right: head.x, top: head.y, bottom: head.y }
    expect(overlaps(spot, boxOf(foe))).toBe(false)
    const parts = foes.circumspect.parts?.(foe) ?? []
    expect(parts.some(({ box }) => overlaps(box, spot))).toBe(true)
  })
})
