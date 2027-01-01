import { describe, expect, it } from "vitest"
import { createGame } from "@/src/session/game"
import { NO_BUTTONS } from "@/src/session/buttons"
import { wildIn } from "@/src/session/wild"
import { NO_INPUT } from "@/src/sim/input"
import { startRun, stepRun } from "@/src/sim/run"
import { bellguard } from "@/src/sim/heroes/bellguard"
import type { Run } from "@/src/sim/state"
import { writeDown } from "@/src/sim/writeDown"

const begin = (more: Partial<Parameters<typeof startRun>[0]> = {}) =>
  startRun({
    random: 5,
    ringer: { name: "Wren", hero: "bellguard", quirk: "storyteller" },
    stats: bellguard.stats,
    color: 0,
    ...more,
  })

const playOn = (run: Run) => {
  for (let i = 0; i < 1500; i += 1) {
    stepRun(run, {
      ...NO_INPUT,
      right: i % 400 < 300,
      jump: i % 50 < 12,
      attack: i % 23 < 3,
      down: i % 400 > 340,
      up: i % 90 === 0,
      dash: i % 130 === 0,
    })
  }
}

describe("what is only tried out", () => {
  it("is there only for who asks for it by name, and with debug", () => {
    const wildOf = (query: string) => wildIn(new URLSearchParams(query))
    expect(wildOf("?debug&fun=ribbon")).toBe("ribbon")
    expect(wildOf("?debug&fun=again")).toBe("again")
    for (const query of ["", "?debug", "?fun=ribbon", "?debug&fun=teapot"]) {
      expect(wildOf(query)).toBeUndefined()
    }
  })

  it("leaves no trace in the plain game", () => {
    const run = begin()
    playOn(run)
    expect(run).not.toHaveProperty("wild")
    expect(writeDown(run)).not.toMatch(/isTied|isOfTied|"wild"/)
    // Nor does the game ask for it by itself.
    const game = createGame({
      storage: { getItem: () => null, setItem: () => {} },
      seed: 5,
    })
    const next = game.foresee()
    expect(next).not.toBeNull()
    expect(next).not.toHaveProperty("wild")
  })

  it("changes nothing in the castle but how bold the foes are", () => {
    const plain = begin()
    for (const wild of ["ribbon", "again"] as const) {
      const tried = begin({ wild })
      delete tried.wild
      tried.rooms.forEach((room, i) => {
        room.boldness = plain.rooms[i].boldness
      })
      expect(writeDown(tried)).toBe(writeDown(plain))
    }
  })

  it("can be kept at a door, and gone on with", () => {
    const run = begin({ wild: "again" })
    playOn(run)
    expect(run.wild?.again?.frames.length).toBeGreaterThan(0)
    expect(() => writeDown(run)).not.toThrow()
  })

  it("begins with the game that was asked for it", () => {
    const game = createGame({
      storage: { getItem: () => null, setItem: () => {} },
      seed: 5,
      wild: "ribbon",
    })
    game.step(NO_BUTTONS)
    expect(game.foresee()?.wild?.name).toBe("ribbon")
  })
})
