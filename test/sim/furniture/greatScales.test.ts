import { describe, expect, it } from "vitest"
import { ouncesIn, panX, panY } from "@/src/sim/foes/hundredwightHeft"
import { forceOf, greatScales } from "@/src/sim/furniture/greatScales"
import { CELL } from "@/src/sim/grid"
import { fishUp, type Load } from "@/src/sim/heroes/knacks/boat/load"
import { CREAK_STEPS } from "@/src/sim/heroes/knacks/door/slam"
import { launch } from "@/src/sim/shots"
import { play } from "../play"
import {
  facingHim,
  freeSide,
  him,
  holdOver,
  plungeInto,
  scalesOf,
} from "../foes/weighing"

const whatIsTold = (events: ReturnType<typeof play>) =>
  events.flatMap((event) => (event.type === "furniture" ? [event.what] : []))

describe("the great scales", () => {
  it("hang down where he is, and up where he isn't", () => {
    const run = facingHim()
    const scales = scalesOf(run)
    const free = freeSide(run)
    expect(panY(scales, free)).toBeLessThan(him(run).y - 4 * CELL)
  })

  it("only dip if somebody drops in", () => {
    const run = facingHim()
    const side = freeSide(run)
    holdOver(run, side, CELL)
    const events = play(run, {}, 40, () => run.hero.isGrounded)
    expect(whatIsTold(events)).toEqual(["dips"])
    expect(him(run).y).toBe(scalesOf(run).homeY)
  })

  it("carry the hero down with them after a plunge, and back up again", () => {
    const run = facingHim()
    const side = freeSide(run)
    const events = plungeInto(run, side, 3 * CELL)
    expect(whatIsTold(events)).toEqual(["slams"])
    const from = run.hero.y
    play(run, {}, 10)
    expect(run.hero.y).toBeGreaterThan(from + 2 * CELL)
    expect(run.hero.y).toBeCloseTo(panY(scalesOf(run), side))
  })

  it("carry the door of the doorward, which weighs as well", () => {
    const run = facingHim(0, "doorward")
    const side = freeSide(run)
    const scales = scalesOf(run)
    holdOver(run, side, 1)
    play(run, {}, 5)
    play(run, { spell: true }, 5)
    const { knack } = run.hero
    const door = knack?.of === "doorward" ? knack.door : null
    expect(door?.y).toBeCloseTo(panY(scales, side))
    play(run, { attack: true }, 1)
    play(run, {}, CREAK_STEPS + 10)
    expect(door?.y).toBeCloseTo(panY(scales, side))
  })

  it("are pressed by the door of the doorward when it slams in the free pan", () => {
    const set = () => {
      const run = facingHim(0, "doorward")
      const side = freeSide(run)
      holdOver(run, side, 1)
      play(run, {}, 5)
      play(run, { spell: true }, 5)
      // He goes back to the middle, and only his door stands there.
      run.hero.x = (panX(scalesOf(run), 1) + panX(scalesOf(run), -1)) / 2
      play(run, {}, 20)
      return run
    }
    const run = set()
    Object.assign(him(run), { attack: "ounces", mood: "windup", moodSteps: 0 })
    const events = play(run, { attack: true }, CREAK_STEPS + 3)
    expect(whatIsTold(events)).toContain("slams")
    expect(him(run).attack).toBe("thrown")
  })

  it("feel what the angler has on the boat", () => {
    const forceWith = (boat: Load[]) => {
      const run = facingHim(0, "angler")
      if (run.hero.knack?.of !== "angler") throw new Error("No boat")
      run.hero.knack.boat = boat
      const landing = { fall: 3 * CELL, isPlunge: false }
      return forceOf(run, scalesOf(run), freeSide(run), landing)
    }
    const boot = fishUp("boot", 0, 0)
    expect(forceWith([boot])).toBeGreaterThan(forceWith([]))
    expect(forceWith([boot, boot])).toBeGreaterThan(forceWith([boot]))
  })

  it("carry the little weights, which hurt nobody there", () => {
    const run = facingHim()
    const side = freeSide(run)
    const scales = scalesOf(run)
    launch(run, {
      look: "ounce",
      size: 40,
      damage: 10,
      gravity: 0.5,
      x: panX(scales, side),
      y: panY(scales, side) - CELL,
      vx: 0,
      vy: 1,
    })
    play(run, {}, 40)
    expect(ouncesIn(run, side)).toHaveLength(1)
    holdOver(run, side, 1)
    play(run, {}, 20)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("are worth coming down in only where he isn't", () => {
    const run = facingHim()
    const scales = scalesOf(run)
    const [spot] = greatScales.asks?.(scales, run) ?? []
    const middle = (spot.left + spot.right) / 2
    expect(middle).toBe(panX(scales, freeSide(run)))
  })
})
