import { describe, expect, it } from "vitest"
import { dropPresent, type Present, TICKS_FOR } from "@/src/sim/quirks/birthday"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { calmFoe, goldAround, runWith } from "./odd"

describe("somebody's birthday", () => {
  const party = () => {
    const run = runWith("birthday")
    const foe = calmFoe(run)
    foe.health = 1000
    play(run, {}, 1)
    return { run, foe }
  }
  /** Only this one present, on the floor beside the hero. */
  const present = (run: Run, holds: Present["holds"], away: number) => {
    run.odd.presents = []
    dropPresent(run, run.hero.x + away, run.hero.y - 30, 30, holds)
    playUntil(run, ({ odd }) => !!odd.presents?.[0]?.isGrounded)
    return run.odd.presents[0]
  }

  it("begins with a present, which is a kind one", () => {
    const { run } = party()
    expect(run.odd.presents?.length).toBe(1)
    expect(run.odd.presents?.[0].holds).not.toBe("bang")
  })

  it("has a foe that falls leave another", () => {
    const { run, foe } = party()
    Object.assign(foe, { health: 1, x: run.hero.x + 100 })
    run.odd.presents = []
    playUntil(run, ({ odd }) => odd.presents?.length === 1, { attack: true })
    expect(run.rooms[run.at].foes).toEqual([])
  })

  it("opens a little after somebody touches it, and pays", () => {
    const { run } = party()
    const one = present(run, "gold", 60)
    playUntil(run, () => one.ticks > 0, { right: true })
    expect(goldAround(run) + run.gold).toBe(0)
    play(run, {}, TICKS_FOR.gold + 1)
    expect(run.odd.presents).toEqual([])
    expect(goldAround(run) + run.gold).toBeGreaterThan(0)
  })

  it("flies off if it is struck", () => {
    const { run } = party()
    const one = present(run, "gold", 110)
    const { x } = one
    play(run, { attack: true }, 1)
    play(run, {}, 20)
    expect(one.x).toBeGreaterThan(x + 100)
    expect(one.ticks).toBeGreaterThan(0)
  })

  it("stays with the first foe that it meets", () => {
    const { run, foe } = party()
    const one = present(run, "bang", 110)
    foe.x = one.x + 220
    play(run, { attack: true }, 1)
    play(run, {}, 45)
    expect(Math.abs(one.x - foe.x)).toBeLessThan(100)
  })

  it("ticks before it goes bang, and then hurts whoever is near", () => {
    const { run, foe } = party()
    const { health } = run.hero
    const one = present(run, "bang", 110)
    foe.x = one.x + 330
    play(run, { attack: true }, 1)
    play(run, {}, TICKS_FOR.bang - 5)
    expect(run.odd.presents?.length).toBe(1)
    expect(foe.health).toBe(1000)
    playUntil(run, ({ odd }) => odd.presents?.length === 0)
    expect(foe.health).toBeLessThan(1000)
    expect(run.hero.health).toBe(health)
  })

  it("is gone if it falls out of the room", () => {
    const { run } = party()
    const one = present(run, "gold", 300)
    one.y += 5000
    play(run, {}, 1)
    expect(run.odd.presents).toEqual([])
  })

  it("hurts its ringer as well, who stays beside it", () => {
    const { run } = party()
    const { health } = run.hero
    const one = present(run, "bang", 40)
    playUntil(run, () => one.ticks > 0)
    playUntil(run, ({ odd }) => odd.presents?.length === 0)
    expect(run.hero.health).toBeLessThan(health)
  })
})
