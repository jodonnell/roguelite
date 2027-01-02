import { describe, expect, it } from "vitest"
import { STAR_STEPS } from "@/src/sim/furniture/sleepingStar"
import { heroMiddle } from "@/src/sim/finds/harm"
import { CELL } from "@/src/sim/grid"
import { ledgesOf } from "../rooms/poses"
import { play, playUntil } from "../play"
import { goTo, standAt, told } from "../secrets/hide"
import { castleWith, inside, thing, wayPiece } from "./find"
import type { Run } from "@/src/sim/state"

const starsIn = (run: Run) =>
  run.rooms[run.at].pieces.filter(({ kind }) => kind === "sleepingStar")
const touch = (run: Run, star: { x: number; y: number }) => {
  standAt(run, star.x, star.y + run.hero.y - heroMiddle(run).y)
  run.hero.isGrounded = false
  return play(run, {}, 1)
}

describe("a cold hearth", () => {
  const before = () => {
    const { run, way } = castleWith("starRoof")
    goTo(run, way.room)
    const { x, y } = wayPiece(run, way)
    standAt(run, x, y)
    return { run, way }
  }

  it("draws up whoever stands in it and looks up", () => {
    const { run, way } = before()
    playUntil(run, ({ at }) => at === way.to, { up: true }, 200)
  })

  it("does nothing to whoever goes by, or only jumps", () => {
    const { run, way } = before()
    play(run, { jump: true }, 40)
    play(run, { up: true }, 8)
    play(run, {}, 100)
    expect(run.at).toBe(way.room)
    expect(run.hidden.going).toBeNull()
  })
})

describe("the roof", () => {
  it("has rings of smoke that carry one up", () => {
    const { run } = inside("starRoof")
    run.hero.isGrounded = false
    const ring = () => ledgesOf(run).find(({ y }) => y > 0)
    playUntil(run, () => ring() !== undefined)
    const from = ring()
    if (!from) throw new Error("There is no ring")
    standAt(run, (from.left + from.right) / 2, from.y)
    play(run, {}, 90)
    expect(run.hero.isGrounded).toBe(true)
    expect(run.hero.y).toBeLessThan(from.y - 60)
  })

  it("has a sky that nobody flies out of", () => {
    const { run } = inside("starRoof")
    const { hero } = run
    for (let i = 0; i < 200; i += 1) {
      Object.assign(hero, { vy: -CELL / 4, isGrounded: false })
      play(run, {}, 1)
      expect(hero.y).toBeGreaterThanOrEqual(hero.height)
    }
    playUntil(run, () => hero.isGrounded)
  })

  it("has seven stars that wake when they are touched, and fall asleep again", () => {
    const { run } = inside("starRoof")
    const stars = starsIn(run)
    expect(stars).toHaveLength(7)
    expect(told(touch(run, stars[0]), "sleepingStar", "wakes")).toBe(true)
    expect(stars[0].state).toBe("awake")
    play(run, {}, STAR_STEPS + 2)
    expect(stars[0].state).toBe("")
  })

  it("rains gold once all of them are awake, but only once", () => {
    const { run } = inside("starRoof")
    const events = starsIn(run).flatMap((star) => touch(run, star))
    expect(told(events, "sleepingStar", "all")).toBe(true)
    expect(run.rooms[run.at].loot.length).toBeGreaterThan(7)
    play(run, {}, STAR_STEPS + 2)
    expect(starsIn(run).every(({ state }) => state === "wished")).toBe(true)
    const again = starsIn(run).flatMap((star) => touch(run, star))
    expect(told(again, "sleepingStar", "all")).toBe(false)
  })

  it("wakes them by a blow as well", () => {
    const { run } = inside("starRoof")
    const star = thing(run, "sleepingStar", 6)
    standAt(run, star.x - 90, star.y + 60)
    run.hero.facing = 1
    playUntil(run, () => star.state === "awake", { attack: true }, 40)
  })
})
