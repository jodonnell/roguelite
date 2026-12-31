import { describe, expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import { OPPOSITE } from "@/src/sim/castle"
import { scatterGold } from "@/src/sim/loot"
import { magnetic } from "@/src/sim/quirks/magnetic"
import type { Side } from "@/src/sim/rooms/template"
import { launch } from "@/src/sim/shots"
import { play, playUntil } from "../play"
import { calmFoe, runWith } from "./odd"

describe("a magnetic heir", () => {
  it("has coins come from the other end of the room", () => {
    const run = runWith("magnetic")
    calmFoe(run)
    scatterGold(run, 9, run.hero.x + 900, run.hero.y - 60)
    playUntil(run, ({ gold }) => gold === 9)
  })

  it("draws shots to it too", () => {
    const passes = (quirk: "magnetic" | "storyteller") => {
      const run = runWith(quirk)
      calmFoe(run)
      launch(run, {
        look: "chip",
        size: 20,
        damage: 5,
        gravity: 0,
        x: run.hero.x + 640,
        y: run.hero.y - 200,
        vx: -8,
        vy: 0,
      })
      return play(run, {}, 90).some(({ type }) => type === "heroHurt")
    }
    expect(passes("storyteller")).toBe(false)
    expect(passes("magnetic")).toBe(true)
  })

  it("leaves alone what a boss drops in its place, or there is no way between", () => {
    const run = runWith("magnetic")
    calmFoe(run)
    launch(run, {
      look: "quaver",
      size: 20,
      damage: 5,
      gravity: 0,
      x: run.hero.x + 200,
      y: run.hero.y - 400,
      vx: 0,
      vy: 2,
    })
    const [note] = run.shots
    const { x } = note
    play(run, {}, 60)
    expect(note.x).toBe(x)
  })

  it("finds a little in the walls of each room, but only once", () => {
    const run = runWith("magnetic")
    play(run, {}, 1)
    const start = run.at
    const { exits } = run.castle.rooms[start]
    const [[side, next]] = Object.entries(exits) as [Side, number][]
    const visit = (room: number, from: Side) => {
      run.rooms[room].foes = []
      run.hero.isGrounded = true
      const { gold } = run
      enterRoom(run, room, from)
      // As if it had come in by the door in this very step.
      magnetic.react?.(run)
      play(run, {}, 120)
      return run.gold - gold
    }
    const back = OPPOSITE[side]
    expect(visit(next, back)).toBeGreaterThan(0)
    expect(visit(start, side)).toBe(0)
    expect(visit(next, back)).toBe(0)
  })
})
