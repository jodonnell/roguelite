import { describe, expect, it } from "vitest"
import { type Shot, launch } from "@/src/sim/shots"
import { newRun, play, playUntil, runIn } from "./play"

const BLOT = {
  look: "blot",
  size: 34,
  damage: 5,
  gravity: 0.4,
  vx: 0,
  vy: 0,
} satisfies Partial<Shot> & { size: number }

const roomWithDoors = () =>
  runIn(`
########TT######
#..............#
L..............R
L..............R
L.@............R
########--######
########BB######
`)

it.each([
  { way: "the floor", vx: 0, x: 9 },
  { way: "a side", vx: 20, x: 13 },
])("a shot that flies out by a door in $way is gone", ({ vx, x }) => {
  const run = roomWithDoors()
  const y = run.hero.y - run.hero.height / 2
  launch(run, { ...BLOT, x: x * 60, y, vx, gravity: vx ? 0 : BLOT.gravity })
  play(run, {}, 120)
  expect(run.shots).toEqual([])
})

it("a shot that flies out by a door in the ceiling comes down again", () => {
  const run = roomWithDoors()
  launch(run, { ...BLOT, x: 9 * 60, y: 120, vy: -14 })
  const [shot] = run.shots
  play(run, {}, 60, () => shot.y < -shot.height)
  expect(shot.y).toBeLessThan(-shot.height)
  play(run, {}, 60, () => shot.y > 60)
  expect(run.shots).toEqual([shot])
})

describe("a shot that waits", () => {
  const WAITS = 30
  /** One that hangs right on the hero, or somewhere over it. */
  const hang = (over: number) => {
    const run = newRun()
    const { x, y } = run.hero
    const still = { gravity: 1, vx: 0, vy: 0 }
    const what = { look: "chip", size: 40, damage: 5, waits: WAITS } as const
    launch(run, { ...what, ...still, x, y: y - over })
    return run
  }

  it("hangs where it is until its time has come, and then flies", () => {
    const run = hang(300)
    const [shot] = run.shots
    const { y } = shot
    play(run, {}, WAITS)
    expect(shot.y).toBe(y)
    play(run, {}, 5)
    expect(shot.y).toBeGreaterThan(y)
  })

  it("does no harm while it hangs", () => {
    const run = hang(10)
    play(run, {}, WAITS)
    expect(run.hero.health).toBe(run.stats.health)
    playUntil(run, ({ hero, stats }) => hero.health < stats.health)
  })
})
