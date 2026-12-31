import { describe, expect, it } from "vitest"
import { boxOf } from "@/src/sim/body"
import type { FindName } from "@/src/sim/finds"
import { BEAT_STEPS } from "@/src/sim/finds/threeLeggedMetronome"
import { NO_HELP } from "@/src/sim/help"
import { launch, type ShotLook } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { fieldWith, lossOf, putFoe } from "./field"

const isReady = ({ freeze, hero }: Run) => freeze === 0 && hero.move === "free"
const swing = (run: Run) => {
  playUntil(run, isReady)
  run.hero.facing = 1
  play(run, { attack: true }, 1)
  return playUntil(run, isReady)
}
const didIn = (events: Run["events"], find: FindName) =>
  events.filter((event) => event.type === "find" && event.find === find)

describe("the three-legged metronome", () => {
  /** Swings so that the blow lands so many steps after a tick. */
  const strikeAt = (after: number) => {
    const run = fieldWith(["threeLeggedMetronome"])
    const foe = putFoe(run, 100)
    const beat = () => run.finds.tallies.threeLeggedMetronome ?? 0
    const wanted =
      (after - run.stats.windup + 2 * BEAT_STEPS) % BEAT_STEPS || BEAT_STEPS
    playUntil(run, () => beat() % BEAT_STEPS === wanted % BEAT_STEPS)
    play(run, { attack: true }, 1)
    play(run, {}, 30)
    return lossOf(foe)
  }

  it("makes a blow on the beat much harder, and no other", () => {
    const off = strikeAt(BEAT_STEPS / 2)
    expect(off).toBeGreaterThan(0)
    expect(strikeAt(4)).toBeGreaterThan(off * 2)
  })

  it("ticks only while there is somebody to hit", () => {
    const run = fieldWith(["threeLeggedMetronome"])
    const ticks = () =>
      didIn(play(run, {}, 3 * BEAT_STEPS), "threeLeggedMetronome").length
    expect(ticks()).toBe(0)
    putFoe(run, 400)
    expect(ticks()).toBeGreaterThanOrEqual(2)
  })
})

describe("the eggshell crown", () => {
  it("doubles blows while it is whole", () => {
    const [plain, crowned] = [[], ["eggshellCrown"] as const].map((finds) => {
      const run = fieldWith(finds)
      const foe = putFoe(run, 100)
      play(run, {}, 2)
      swing(run)
      return lossOf(foe)
    })
    expect(crowned).toBeCloseTo(2 * plain)
  })

  it("breaks with the next wound, which is worse, and hits all around", () => {
    const touched = (finds: readonly FindName[]) => {
      // With blows that are all the same.
      const run = fieldWith(finds, { ownAttack: null })
      const near = putFoe(run, 180)
      const foe = putFoe(run, 0)
      run.hero.safeSteps = 0
      play(run, {}, 1)
      return { run, near, foe, lost: run.stats.health - run.hero.health }
    }
    const plain = touched([])
    const { run, near, foe, lost } = touched(["eggshellCrown"])
    expect(lost).toBeGreaterThan(plain.lost)
    expect(lossOf(near)).toBeGreaterThan(0)
    run.rooms[run.at].foes = [near]
    foe.health = 0
    run.hero.safeSteps = Infinity
    play(run, {}, 60)
    near.x = run.hero.x + 100
    const before = near.health
    run.hero.safeSteps = Infinity
    swing(run)
    const broken = before - near.health
    // It is whole again once a room is won.
    near.health = 1
    near.x = run.hero.x + 100
    swing(run)
    const next = putFoe(run, 100)
    play(run, {}, 2)
    next.x = run.hero.x + 100
    swing(run)
    expect(lossOf(next)).toBeCloseTo(2 * broken)
  })

  it("never takes the last health by itself", () => {
    const run = fieldWith(["eggshellCrown"])
    putFoe(run, 0)
    run.hero.safeSteps = 0
    const { touch } = { touch: 40 }
    run.hero.health = touch
    play(run, {}, 1)
    expect(run.ending).toBeNull()
    expect(run.hero.health).toBeGreaterThan(0)
  })
})

describe("a moon in a bucket", () => {
  it("has whoever is hit float up, and come down hard", () => {
    const run = fieldWith(["moonInABucket"])
    const foe = putFoe(run, 100, { isStill: false })
    const { y } = foe
    const beside = putFoe(run, 210)
    swing(run)
    const once = lossOf(foe)
    playUntil(run, () => foe.y < y - 100)
    // It does no harm up there.
    expect(foe.dazedSteps).toBeGreaterThan(0)
    beside.x = foe.x + 90
    playUntil(run, () => lossOf(foe) > once)
    expect(foe.isGrounded).toBe(true)
    expect(lossOf(beside)).toBeGreaterThan(0)
    const { health } = foe
    play(run, {}, 180)
    expect(foe.health).toBe(health)
    expect(run.finds.things).toHaveLength(0)
  })

  it("can't lift the heavy ones", () => {
    const run = fieldWith(["moonInABucket"])
    const heavy = putFoe(run, 120, { kind: "tollcrab" })
    const { y } = heavy
    heavy.facing = 1
    swing(run)
    play(run, {}, 10)
    expect(heavy.y).toBeGreaterThan(y - 60)
    expect(run.finds.things).toHaveLength(0)
  })
})

describe("a racket that cheats", () => {
  const meet = (finds: readonly FindName[], look: ShotLook) => {
    const run = fieldWith(finds)
    run.help = NO_HELP
    const foe = putFoe(run, 500)
    const { left, top } = boxOf(run.hero)
    run.hero.facing = 1
    play(run, { attack: true }, 1)
    launch(run, {
      look,
      size: 30,
      damage: 10,
      gravity: 0,
      x: left + 130,
      y: top + 60,
      vx: -2,
      vy: 0,
    })
    play(run, {}, 90)
    return lossOf(foe)
  }

  it("sends back what is struck out of the air, and harder", () => {
    expect(meet([], "blot")).toBe(0)
    expect(meet(["cheatingRacket"], "blot")).toBeGreaterThan(10)
  })

  it("does nothing about what can't be struck", () => {
    expect(meet(["cheatingRacket"], "wave")).toBe(0)
  })

  it("lets a button go, as its thread is there to be cut", () => {
    expect(meet(["cheatingRacket"], "button")).toBe(0)
  })
})
