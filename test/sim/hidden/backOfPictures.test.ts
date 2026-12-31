import { describe, expect, it } from "vitest"
import { roomBefore } from "@/src/sim/furniture/eyePortrait"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { goTo, standAt, told } from "../secrets/hide"
import { castleWith, inside, thing, wayPiece } from "./find"

const poke = (run: Run, which: number) => {
  const portrait = thing(run, "eyePortrait", which)
  standAt(run, portrait.x - 60, portrait.y)
  run.hero.facing = 1
  play(run, {}, 2)
  return playUntil(run, () => portrait.state === "poked", { attack: true }, 60)
}

describe("a crooked picture", () => {
  it("lets one jump into the hole behind it, once it was struck aside", () => {
    const { run, way } = castleWith("backOfPictures")
    goTo(run, way.room)
    const { x, y } = wayPiece(run, way)
    standAt(run, x, y)
    play(run, { jump: true }, 40)
    play(run, {}, 60)
    expect(run.at).toBe(way.room)
    playUntil(run, () => wayPiece(run, way).state === "aside", { attack: true })
    play(run, {}, 60)
    standAt(run, x, y)
    playUntil(run, ({ at }) => at === way.to, { jump: true }, 120)
  })
})

describe("the back of a portrait", () => {
  it("pokes whoever stands before it, in another room", () => {
    const { run } = inside("backOfPictures")
    play(run, {}, 5)
    const portrait = thing(run, "eyePortrait")
    const room = roomBefore(portrait, run)!
    const before = run.rooms[room].foes.map(({ health }) => health)
    expect(before.length).toBeGreaterThan(0)
    expect(told(poke(run, 0), "eyePortrait", "pokes")).toBe(true)
    run.rooms[room].foes.forEach(({ health, dazedSteps }, i) => {
      expect(health).toBeLessThan(before[i])
      expect(health).toBeGreaterThan(0)
      expect(dazedSteps).toBeGreaterThan(0)
    })
  })

  it("never looks at the boss, nor at the same room as another", () => {
    const { run } = inside("backOfPictures")
    play(run, {}, 2)
    const rooms = [0, 1, 2].map((which) =>
      roomBefore(thing(run, "eyePortrait", which), run),
    )
    expect(new Set(rooms).size).toBe(3)
    expect(rooms).not.toContain(run.castle.boss)
  })

  it("has a little gold behind it when nobody is left", () => {
    const { run } = inside("backOfPictures")
    run.hidden.stares = []
    expect(told(poke(run, 1), "eyePortrait", "nobody")).toBe(true)
    expect(run.rooms[run.at].loot.length).toBeGreaterThan(0)
  })
})
