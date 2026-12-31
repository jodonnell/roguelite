import { describe, expect, it } from "vitest"
import type { FoeName } from "@/src/sim/foes"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "./play"

/*
 * What the bosses ask is met in small before: waves along the floor to jump over, and
 * shots to hit back.
 */

const hall = (mark: string) => `
##############################
#............................#
#............................#
#............................#
#............................#
#............................#
#............................#
#.......@.......${mark}............#
##############################
`
const foeOf = (run: Run) => run.rooms[run.at].foes[0]
const against = (mark: string, boldness: number) => {
  const run = runIn(hall(mark))
  run.rooms[run.at].boldness = boldness
  return run
}
/** All that is seen flying in some attacks of a foe that harms nobody. */
const shotsOf = (
  mark: string,
  boldness: number,
  change?: (run: Run) => void,
) => {
  const run = against(mark, boldness)
  change?.(run)
  const looks = new Set<string>()
  for (let i = 0; i < 900; i += 1) {
    run.hero.safeSteps = 99
    play(run, {}, 1)
    for (const { look } of run.shots) looks.add(look)
  }
  return [...looks].toSorted()
}

describe("bold foes", () => {
  it("do more than kind ones do", () => {
    expect(shotsOf("s", 0)).toEqual(["blot"])
    expect(shotsOf("s", 1)).toEqual(["ball", "blot"])
    expect(shotsOf("m", 0)).toEqual([])
    expect(shotsOf("m", 1)).toEqual(["gust"])
  })

  it("warn for longer before that", () => {
    for (const [mark, look] of [
      ["s", "ball"],
      ["m", "gust"],
    ] as const) {
      const windups: Record<string, number> = {}
      const run = against(mark, 1)
      let steps = 0
      for (let i = 0; i < 1500; i += 1) {
        run.hero.safeSteps = 99
        const { mood, moodSteps, attack } = foeOf(run)
        play(run, {}, 1)
        if (mood !== "windup" || foeOf(run).mood !== "strike") continue
        steps = moodSteps
        windups[attack] = Math.min(windups[attack] ?? Infinity, steps)
      }
      expect(Object.keys(windups), look).toEqual(
        expect.arrayContaining(["", "ask"]),
      )
      expect(windups.ask).toBeGreaterThan(windups[""])
    }
  })
})

describe("the ball of a bold sloshpot", () => {
  it("goes back to it when it is hit, and hurts it", () => {
    const run = against("s", 1)
    const { health } = foeOf(run)
    playUntil(run, ({ shots }) => shots.some(({ look }) => look === "ball"))
    playUntil(run, ({ hero, shots, stats }) =>
      shots.some(({ x, look }) => {
        return look === "ball" && x - hero.x < stats.reach
      }),
    )
    play(run, { attack: true }, 1)
    playUntil(run, () => (foeOf(run)?.health ?? 0) < health, {}, 200)
  })

  it("isn't thrown at a hero on another floor", () => {
    const up = (run: Run) => {
      run.hero.y -= 4 * CELL
      run.rooms[run.at].grid[4].fill("platform", 1, 16)
      run.hero.y = 4 * CELL
    }
    expect(shotsOf("s", 1, up)).toEqual(["blot"])
  })
})

describe("the gust of a bold omnibus", () => {
  /** Whether a hero who runs clear of the leap is hurt, with a jump or without. */
  const isHurt = (jumps: boolean) => {
    const run = against("m", 1)
    playUntil(run, () => foeOf(run).mood === "strike")
    // Clear of the book, but not of what it blows along the floor.
    playUntil(run, ({ shots }) => shots.length > 0, {}, 200)
    const { hero, stats } = run
    const gust = run.shots.find(({ vx }) => vx < 0)
    if (!gust) throw new Error("There is no gust")
    Object.assign(hero, { x: gust.x - 170, health: stats.health, safeSteps: 0 })
    play(run, { jump: jumps }, 45)
    return hero.health < stats.health
  }

  it("is jumped over, and hits who stands there", () => {
    expect(isHurt(false)).toBe(true)
    expect(isHurt(true)).toBe(false)
  })
})

it.each<[FoeName, string]>([
  ["sloshpot", "s"],
  ["omnibus", "m"],
])("a bold %s has no more health than others", (_, mark) => {
  expect(foeOf(against(mark, 1)).health).toBe(foeOf(against(mark, 0)).health)
})
