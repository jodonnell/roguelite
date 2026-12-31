import { describe, expect, it } from "vitest"
import { trinkets, type TrinketName } from "@/src/sim/trinkets"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import {
  calm,
  collarOf,
  foeOf,
  give,
  knackOf,
  magpieIn,
  pressKnack,
} from "./magpie"

const FAR = "#...@.......c.....#"
const names = Object.keys(trinkets) as TrinketName[]
const thrownOf = (run: Run) => knackOf(run).thrown
const magpieWith = (floor: string, ...collar: TrinketName[]) => {
  const run = magpieIn(floor)
  for (const foe of run.rooms[run.at].foes) calm(foe)
  give(run, ...collar)
  return run
}

describe("the magpie's throw", () => {
  it.each(names)("throws the %s, and hits a foe far off", (name) => {
    const run = magpieWith(FAR, name)
    const foe = foeOf(run)
    const { health } = foe
    pressKnack(run)
    expect(collarOf(run)).toEqual([])
    playUntil(run, () => foe.health < health, {}, 90)
  })

  it("throws the last thing first", () => {
    const run = magpieWith("#...@.............#", "flame", "brass")
    pressKnack(run)
    expect(collarOf(run)).toEqual(["flame"])
  })

  it("goes on running, and doesn't stop to throw", () => {
    const run = magpieWith("#...@.............#", "brass")
    play(run, { right: true }, 10)
    const { vx } = run.hero
    pressKnack(run, { right: true })
    expect(run.hero.move).toBe("free")
    expect(run.hero.vx).toBeGreaterThanOrEqual(vx)
  })

  it("throws where it is held to", () => {
    const wayOf = (keys: Parameters<typeof play>[1], isUp = false) => {
      const run = magpieWith("#...@.............#", "brass")
      if (isUp) playUntil(run, ({ hero }) => !hero.isGrounded, { jump: true })
      pressKnack(run, { ...keys, jump: isUp })
      const [{ vx, vy }] = thrownOf(run)
      return [Math.sign(vx), Math.sign(vy)]
    }
    expect(wayOf({})).toEqual([1, 0])
    expect(wayOf({ left: true })).toEqual([-1, 0])
    expect(wayOf({ up: true })).toEqual([0, -1])
    expect(wayOf({ right: true, up: true })).toEqual([1, -1])
    expect(wayOf({ down: true }, true)).toEqual([0, 1])
    // There is only floor under its feet.
    expect(wayOf({ down: true })).toEqual([1, 0])
  })

  it("is lifted by what it throws down", () => {
    const run = magpieWith("#...@.............#", "brass")
    play(run, { jump: true }, 1)
    playUntil(run, ({ hero }) => hero.vy > 3, { jump: true })
    pressKnack(run, { down: true })
    expect(run.hero.vy).toBeLessThan(0)
  })
})

describe("the brass", () => {
  it("comes back from a foe, is caught, and can be thrown again", () => {
    const run = magpieWith(FAR, "brass")
    pressKnack(run)
    playUntil(run, () => collarOf(run).length > 0, {}, 200)
    pressKnack(run)
    expect(thrownOf(run)).toHaveLength(1)
  })

  it("is lost when the magpie isn't there to catch it", () => {
    const run = magpieWith(FAR, "brass")
    // It falls by the throw, so that the brass can't come off it again.
    foeOf(run).health = 1
    pressKnack(run)
    playUntil(run, () => thrownOf(run)[0].bounces > 0)
    const { hero } = run
    const over = hero.y - hero.height * 3
    playUntil(run, () => {
      Object.assign(hero, { y: over, vy: 0 })
      return thrownOf(run).length === 0
    })
    expect(collarOf(run)).toEqual([])
  })

  it("wears out", () => {
    const run = magpieWith("#...@.....c.......#", "brass")
    foeOf(run).health = 10_000
    let throws = 0
    while (collarOf(run).length > 0) {
      foeOf(run).x = run.hero.x + 300
      run.hero.facing = 1
      throws += 1
      // With something else in its hand it would dart at the foe.
      knackOf(run).robbed[foeOf(run).id] = { steps: 1, lasts: 1, until: 9999 }
      pressKnack(run)
      playUntil(run, () => thrownOf(run).length === 0, {}, 400)
      if (throws > 20) throw new Error("It never wears out")
    }
    expect(throws).toBeGreaterThan(2)
  })

  it("breaks what stands in its way, once each time that it comes by", () => {
    const run = magpieWith("#...@.....o........#", "stamp")
    const { props } = run.rooms[run.at]
    expect(props).toHaveLength(1)
    pressKnack(run)
    const events = playUntil(run, () => thrownOf(run).length === 0)
    expect(events.filter(({ type }) => type === "propHit")).toHaveLength(1)
  })
})
