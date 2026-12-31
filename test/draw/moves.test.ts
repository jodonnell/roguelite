import { createPoser } from "@/src/draw/pose"
import {
  aim,
  aimOf,
  type HeroNumber,
  type HeroPose,
  LONG_AGO,
  MOVES,
  standingAs,
  weaponLengthOf,
} from "@/src/draw/heroes/moves"
import { swingPhase } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"
import { play, runIn } from "@/test/sim/play"

const FLOOR = `
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
.........@......................
################################
################################
`

const clock = LONG_AGO

/** Follows the hero's pose, one step of the game after the other. */
const createFollower = (run: Run) => {
  const poser = createPoser<HeroNumber>(standingAs(MOVES), ["weaponTurn"])
  let pose = poser(aimOf(run, clock))
  return {
    step(keys: Parameters<typeof play>[1]) {
      play(run, keys, 1)
      pose = poser(aimOf(run, clock))
    },
    pose: () => pose,
  }
}

const phaseOf = ({ hero, stats }: Run) => swingPhase(hero, stats)

/** Goes on until the swing is in this phase, or over. */
const follow = (
  run: Run,
  { step }: ReturnType<typeof createFollower>,
  phase: ReturnType<typeof phaseOf>,
) => {
  for (let i = 0; phaseOf(run) !== phase; i += 1) {
    if (i > 100) throw new Error("It never came to that")
    step({})
  }
}

/** How far the weapon points ahead: 1 is straight ahead, and -1 behind. */
const aheadOf = ({ weaponTurn, lean, bodyTurn }: HeroPose) =>
  Math.cos(weaponTurn + lean + bodyTurn)

describe("a swing", () => {
  // The hero's own times, and those of the quickest and the slowest hero.
  it.each([
    { windup: 5, active: 5, recovery: 9, cuts: 1 },
    { windup: 2, active: 6, recovery: 5, cuts: 2 },
    { windup: 13, active: 6, recovery: 14, cuts: 1 },
    { windup: 1, active: 3, recovery: 2, cuts: 1 },
  ])(
    "is drawn back, and then in front for as long as it cuts: $windup, $active, $cuts",
    (stats) => {
      const run = runIn(FLOOR, { stats })
      const follower = createFollower(run)
      // The first comes down, and the second comes up again.
      for (const swing of [1, 2]) {
        follower.step({ attack: true })
        expect(run.hero.swings).toBe(swing)
        while (run.hero.moveSteps < stats.windup - 1) follower.step({})
        if (stats.windup > 1) expect(aheadOf(follower.pose())).toBeLessThan(0)
        follow(run, follower, "active")
        while (phaseOf(run) === "active") {
          expect(aheadOf(follower.pose())).toBeGreaterThan(0.6)
          follower.step({})
        }
        follow(run, follower, null)
      }
    },
  )
})

describe("a hero with swings of its own", () => {
  it("goes through them one after the other, and all their cuts", () => {
    const snap = () => 1
    const cutTo = (weaponTurn: number) => ({ weaponTurn })
    const swings = [
      { windup: cutTo(-3), cuts: [cutTo(0.1), cutTo(0.2)], ease: snap },
      { windup: cutTo(-2), cuts: [cutTo(0.3), cutTo(0.4)], ease: snap },
    ]
    const run = runIn(FLOOR, { stats: { active: 6, cuts: 2 } })
    const seen = new Set<number>()
    for (let i = 0; i < 200 && run.hero.swings < 4; i += 1) {
      play(run, { attack: phaseOf(run) === null }, 1)
      if (phaseOf(run) !== "active") continue
      seen.add(aimOf(run, clock, { ...MOVES, swings }).pose.weaponTurn)
    }
    expect([...seen]).toEqual([0.1, 0.2, 0.3, 0.4])
  })
})

describe("a plunge that lands", () => {
  it("leaves the weapon upright, not out in front as in a blow", () => {
    const run = runIn(FLOOR)
    const poser = createPoser<HeroNumber>(standingAs(MOVES), ["weaponTurn"])
    for (let sinceSlam = 0; sinceSlam < 6; sinceSlam += 1) {
      const pose = poser(aimOf(run, { ...clock, sinceSlam }))
      if (sinceSlam < 4) continue
      expect(Math.abs(aheadOf(pose))).toBeLessThan(0.3)
    }
  })
})

describe("the weapon", () => {
  const HIP = 30
  const LENGTH = 170

  it("has its whole length when it is held up", () => {
    expect(weaponLengthOf(standingAs(MOVES), LENGTH, HIP)).toBe(1)
  })

  it("looks shorter when it points down, and still like a weapon", () => {
    const down = { ...standingAs(MOVES), weaponTurn: Math.PI / 2 }
    const looks = weaponLengthOf(down, LENGTH, HIP)
    // Its hand is this high, so that is all there is room for, or nearly.
    expect(looks * LENGTH).toBeGreaterThanOrEqual(-down.weaponY)
    expect(looks * LENGTH).toBeLessThan(-down.weaponY + 15)
    const low = { ...down, weaponY: 0 }
    expect(weaponLengthOf(low, LENGTH, HIP)).toBeGreaterThan(0.2)
  })
})

describe("a knack", () => {
  it("has moves of its own, which come before all but a hit and the end", () => {
    const run = runIn(FLOOR)
    const own = aim("own", 5, (part) => part, { lean: 1 })
    const moves = { ...MOVES, knack: () => own }
    expect(aimOf(run, clock, moves)).toBe(own)
    run.hero.move = "hurt"
    expect(aimOf(run, clock, moves).key).toBe("hurt")
  })
})
