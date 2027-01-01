import { describe, expect, it } from "vitest"
import { HEARS, hushpuppet, STARE_STEPS } from "@/src/sim/foes/hushpuppet"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { createFoe, hurtsByTouch } from "@/src/sim/stepFoes"
import { TOME_HANGS } from "@/src/sim/tome"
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
#.....@....n...................#
################################
`
const LEDGE = `
################################
#..............................#
#..............................#
#..............................#
#.....@........................#
#...-----......................#
#..............................#
#..............................#
#..........n...................#
################################
`
const puppetOf = (run: Run) => run.rooms[run.at].foes[0]
const isStaring = (run: Run) => puppetOf(run).mood === "strike"
const tomes = (run: Run) => run.shots.filter(({ look }) => look === "tome")
const staring = () => {
  const run = runIn(ROOM)
  playUntil(run, isStaring)
  // Its finger has been up for a moment.
  play(run, {}, 5)
  return run
}

describe("the hushpuppet", () => {
  it("nods off if all is quiet, and is soft then", () => {
    const run = staring()
    playUntil(run, () => !isStaring(run), {}, STARE_STEPS + 1)
    expect(puppetOf(run)).toMatchObject({ mood: "rest", attack: "nods" })
    expect(run.shots).toHaveLength(0)
    expect(hushpuppet.softness?.(puppetOf(run))).toBeGreaterThan(1.5)
    expect(hurtsByTouch(puppetOf(run))).toBe(false)
  })

  it("doesn't mind who tiptoes", () => {
    const run = staring()
    play(run, { left: true }, 20)
    expect(tomes(run)).toHaveLength(0)
  })

  it.each(["jump", "attack", "dash"])(
    "has a book fall on who makes a noise with a %s, and stays there",
    (key) => {
      const run = staring()
      play(run, { [key]: true }, 2)
      expect(tomes(run)).toHaveLength(1)
      const [tome] = tomes(run)
      const { health } = run.hero
      playUntil(
        run,
        () => {
          run.hero.x = tome.x
          return run.hero.health < health
        },
        {},
        120,
      )
    },
  )

  it("lets the book hang there long enough to walk out from under it", () => {
    const run = staring()
    const { health } = run.hero
    play(run, { attack: true }, 2)
    const [{ y }] = tomes(run)
    play(run, { left: true }, TOME_HANGS - 3)
    expect(tomes(run)[0].y).toBe(y)
    play(run, { left: true }, 60)
    expect(tomes(run)).toHaveLength(0)
    expect(run.hero.health).toBe(health)
  })

  it("minds nothing as long as its finger isn't up", () => {
    const run = runIn(ROOM)
    play(run, { attack: true }, 3)
    expect(tomes(run)).toHaveLength(0)
  })

  it("doesn't nod off if somebody was loud", () => {
    const run = staring()
    play(run, { jump: true }, 2)
    playUntil(run, () => !isStaring(run))
    expect(puppetOf(run).attack).not.toBe("nods")
  })

  describe("with an eavesdropper", () => {
    /** Far from the glove, but right under the one on the rope. */
    const farOff = () => {
      const run = staring()
      const glove = puppetOf(run)
      run.hero.x = glove.x + HEARS + 3 * CELL
      return run
    }
    const listenTo = (run: Run) => {
      const { x, y } = run.hero
      const ears = createFoe("eavesdropper", 9, x + 2 * CELL, y - 2 * CELL)
      run.rooms[run.at].foes.push(ears)
      return ears
    }

    it("hears nobody who is far off by itself", () => {
      const run = farOff()
      play(run, { attack: true }, 2)
      expect(tomes(run)).toHaveLength(0)
    })

    it("is told of a noise that only the other can hear", () => {
      const run = farOff()
      listenTo(run)
      play(run, { attack: true }, 2)
      expect(tomes(run)).toHaveLength(1)
      expect(Math.abs(tomes(run)[0].x - run.hero.x)).toBeLessThan(CELL)
    })

    it("is told nothing by one that has fallen off its rope", () => {
      const run = farOff()
      Object.assign(listenTo(run), { attack: "startled", mood: "rest" })
      play(run, { attack: true }, 2)
      expect(tomes(run)).toHaveLength(0)
    })
  })

  it("hushes other foes just the same", () => {
    const run = staring()
    const loud = createFoe("candleback", 9, 17 * CELL, 9 * CELL)
    run.rooms[run.at].foes.push(loud)
    Object.assign(loud, { mood: "windup", moodSteps: 200, facing: 1 })
    const { health } = loud
    playUntil(run, () => tomes(run).length > 0, {}, 60)
    expect(Math.abs(tomes(run)[0].x - loud.x)).toBeLessThan(CELL)
    playUntil(
      run,
      () => {
        loud.x = tomes(run)[0]?.x ?? loud.x
        return loud.health < health
      },
      {},
      120,
    )
  })

  it("comes down on a ledge if that is where the noise was", () => {
    const run = runIn(LEDGE)
    playUntil(run, isStaring)
    play(run, { attack: true }, 2)
    const { y } = run.hero
    let low = 0
    playUntil(run, () => {
      low = Math.max(low, ...tomes(run).map((tome) => tome.y))
      return tomes(run).length === 0
    })
    expect(low).toBeLessThanOrEqual(y)
  })
})
