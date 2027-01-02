import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "../play"

const ROOM = `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..@................c..i.......#
################################
`
const smithOf = (run: Run) =>
  run.rooms[run.at].foes.find(({ kind }) => kind === "slipsmith")!

/** A room in which nothing touches the hero, whatever comes. */
const quietly = (picture = ROOM) => {
  const run = runIn(picture)
  run.hero.safeSteps = 100_000
  return run
}

describe("the slipsmith", () => {
  const alone = () => {
    const run = runIn(ROOM.replace("c", "."))
    smithOf(run).x = run.hero.x + 9 * CELL
    return run
  }

  it("spits a ball that hurts who waits for it", () => {
    const run = alone()
    playUntil(run, () => smithOf(run).mood === "windup")
    expect(run.shots).toHaveLength(0)
    playUntil(run, ({ hero, stats }) => hero.health < stats.health, {}, 300)
  })

  it("is hurt by its own ball, if that is hit back", () => {
    const run = alone()
    const smith = smithOf(run)
    const { health } = smith
    // It hits at the moment at which the ball gets there.
    playUntil(
      run,
      ({ hero, shots }) => {
        const isNear = shots.some(({ x }) => x - hero.x < 2 * CELL)
        play(run, { attack: isNear && run.step % 8 < 2 }, 1)
        return smith.health < health
      },
      {},
      900,
    )
    expect(Math.abs(smith.x - run.hero.x)).toBeGreaterThan(3 * CELL)
  })

  it("keeps away from the hero", () => {
    const run = quietly()
    const smith = smithOf(run)
    smith.x = 14 * CELL
    run.hero.x = 12 * CELL
    playUntil(run, () => smith.x > 16 * CELL)
  })
})

describe("a slipsmith that is hit", () => {
  const struck = (x: number) => {
    const run = quietly(ROOM.replace("c", "."))
    const smith = smithOf(run)
    smith.x = x
    hurtFoe(run, smith, 1, 1)
    return { run, smith }
  }

  it("slides off on its own oil, much further than others", () => {
    const { run, smith } = struck(8 * CELL)
    playUntil(run, () => smith.mood === "rest", {}, 40)
    expect(smith.attack).toBe("skid")
    play(run, {}, 60)
    expect(smith.x).toBeGreaterThan(13 * CELL)
    playUntil(run, () => smith.mood === "idle")
    expect(smith.attack).toBe("")
  })

  it("is dented by a wall, and then easy to hurt", () => {
    const { run, smith } = struck(27 * CELL)
    playUntil(run, () => smith.attack === "dented", {}, 90)
    const { health } = smith
    hurtFoe(run, smith, 2, 1)
    expect(health - smith.health).toBeGreaterThan(2)
  })

  it("isn't lost if it is hit again as it slides", () => {
    const { run, smith } = struck(8 * CELL)
    playUntil(run, () => smith.mood === "rest", {}, 40)
    hurtFoe(run, smith, 1, -1)
    playUntil(run, () => smith.mood === "idle" && smith.attack === "")
  })
})
