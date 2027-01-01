import { describe, expect, it } from "vitest"
import { MOST_KEPT } from "@/src/sim/furniture/oldCarp"
import { play, playUntil } from "../play"
import { goTo, standAt, told } from "../secrets/hide"
import { castleWith, inside, thing, wayPiece } from "./find"

const atCarp = (deposit: number, gold: number) => {
  const { run } = inside("carpBank", { lore: { deposit } })
  const { x, y } = thing(run, "oldCarp")
  standAt(run, x, y)
  run.gold = gold
  return run
}
const goldIn = (run: ReturnType<typeof atCarp>) =>
  run.rooms[run.at].loot.reduce((sum, { value }) => sum + value, run.gold)

describe("a basin", () => {
  it("takes whoever dives into it, and nobody else", () => {
    const { run, way } = castleWith("carpBank")
    goTo(run, way.room)
    const { x, y } = wayPiece(run, way)
    standAt(run, x, y)
    play(run, { jump: true }, 60)
    play(run, { attack: true }, 40)
    play(run, {}, 60)
    expect(run.at).toBe(way.room)
    play(run, { jump: true }, 14)
    playUntil(run, ({ at }) => at === way.to, { down: true, attack: true }, 200)
  })
})

describe("the old carp", () => {
  it("keeps the gold of whoever kneels, up to a certain sum", () => {
    const run = atCarp(0, 200)
    play(run, { down: true }, 120)
    expect(run.hidden.lore?.deposit).toBeGreaterThan(0)
    expect(run.gold + (run.hidden.lore?.deposit ?? 0)).toBe(200)
    play(run, { down: true }, 600)
    expect(run.hidden.lore?.deposit).toBe(MOST_KEPT)
    expect(run.gold).toBe(200 - MOST_KEPT)
  })

  it("takes nothing from who only stands there, or has nothing", () => {
    const run = atCarp(0, 50)
    play(run, {}, 300)
    expect(run.gold).toBe(50)
    run.gold = 0
    play(run, { down: true }, 300)
    expect(run.gold).toBe(0)
    expect(run.hidden.lore?.deposit).toBe(0)
  })

  it("gives twice as much to one who comes after", () => {
    const run = atCarp(60, 0)
    const events = playUntil(run, () => goldIn(run) >= 120, { down: true })
    expect(told(events, "oldCarp", "pays")).toBe(true)
    expect(run.hidden.lore?.deposit).toBe(0)
    play(run, { down: true }, 200)
    expect(run.hidden.lore?.deposit).toBe(0)
  })

  it("never pays a ringer for what it has left there itself", () => {
    const run = atCarp(0, 60)
    play(run, { down: true }, 400)
    expect(run.gold).toBe(0)
    play(run, {}, 60)
    play(run, { down: true }, 400)
    expect(goldIn(run)).toBe(0)
  })
})
