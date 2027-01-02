import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "./play"
import { foeOf } from "./look"

/*
 * What the bosses ask is met in small before: shots to hit back.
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
  })

  it("warn for longer before that", () => {
    const windups: Record<string, number> = {}
    const run = against("s", 1)
    for (let i = 0; i < 1500; i += 1) {
      run.hero.safeSteps = 99
      const { mood, moodSteps, attack } = foeOf(run)
      play(run, {}, 1)
      if (mood !== "windup" || foeOf(run).mood !== "strike") continue
      windups[attack] = Math.min(windups[attack] ?? Infinity, moodSteps)
    }
    expect(Object.keys(windups)).toEqual(expect.arrayContaining(["", "ask"]))
    expect(windups.ask).toBeGreaterThan(windups[""])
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

it("a bold sloshpot has no more health than others", () => {
  expect(foeOf(against("s", 1)).health).toBe(foeOf(against("s", 0)).health)
})
