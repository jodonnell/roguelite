import { describe, expect, it } from "vitest"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { isAt, meet, untilTrick } from "./arena"

const tapesOf = (foe: Foe) => foe.reign?.tapes ?? []

/** Until it has hung up all of its tapes, and pulls at them. */
const untilTaut = () => {
  const met = meet("tapewyrm", { aside: 6, above: 3 })
  untilTrick(met.run, met.foe)
  met.hero.safeSteps = 1e6
  playUntil(
    met.run,
    () => tapesOf(met.foe).length === 3 && isAt(met.foe, "windup")(),
  )
  return met
}

/** Puts a tape right before the hero, and swings at it. */
const cutOne = (run: Run, foe: Foe) => {
  const { hero } = run
  const x = hero.x + hero.facing * CELL
  // The others hang where no sword gets to.
  const away = { x: CELL, y: CELL }
  for (const tape of tapesOf(foe)) Object.assign(tape, { from: away, to: away })
  Object.assign(tapesOf(foe)[0], {
    from: { x, y: hero.y - 3 * CELL },
    to: { x, y: hero.y },
  })
  play(run, { attack: true }, 3)
  play(run, {}, 27)
}

describe("Lord Fathom", () => {
  it("leaves a tape wherever it has gone, right through where the hero stood", () => {
    const { run, hero, foe } = meet("tapewyrm", { aside: 6 })
    untilTrick(run, foe)
    hero.safeSteps = 1e6
    playUntil(run, () => tapesOf(foe).length === 1)
    const [{ from, to }] = tapesOf(foe)
    expect(Math.min(from.x, to.x)).toBeLessThan(hero.x)
    expect(Math.max(from.x, to.x)).toBeGreaterThan(hero.x)
  })

  it("hurts nobody with a tape that only hangs there", () => {
    const { run, hero, foe } = untilTaut()
    const [{ from, to }] = tapesOf(foe)
    Object.assign(hero, { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 })
    hero.safeSteps = 0
    play(run, {}, 10)
    expect(hero.health).toBe(run.stats.health)
  })

  it("hurts whoever stands at a tape as they snap, and then they are gone", () => {
    const { run, hero, foe } = untilTaut()
    Object.assign(tapesOf(foe)[0], {
      from: { x: hero.x - 3 * CELL, y: hero.y - CELL },
      to: { x: hero.x + 3 * CELL, y: hero.y - CELL },
    })
    hero.safeSteps = 0
    playUntil(run, () => tapesOf(foe).length === 0)
    expect(hero.health).toBeLessThan(run.stats.health)
  })

  it("lies on the floor after that, and can be hit in peace", () => {
    const { run, hero, foe } = untilTaut()
    playUntil(run, () => foe.dazedSteps > 0)
    expect(foe.y).toBe(hero.y)
  })

  it("gets the end of a tape that is cut in its face", () => {
    const { run, foe } = untilTaut()
    const { health } = foe
    cutOne(run, foe)
    expect(tapesOf(foe)).toHaveLength(2)
    expect(foe.health).toBeLessThan(health)
  })

  it("falls at once when all are cut, and for longer", () => {
    const lies = ({ run, foe }: ReturnType<typeof meet>) => {
      playUntil(run, () => foe.dazedSteps > 0)
      return foe.dazedSteps
    }
    const all = untilTaut()
    const { foe, run } = all
    foe.reign?.tapes.splice(1)
    cutOne(run, foe)
    expect(lies(all)).toBeGreaterThan(lies(untilTaut()))
  })
})
