import { describe, expect, it } from "vitest"
import { createGame, type Game } from "@/src/session/game"
import { NO_BUTTONS } from "@/src/session/buttons"
import { enterRoom } from "@/src/sim/doors"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { pieces } from "@/src/sound/music"
import { BARS, BEATS, noteAt, type Piece } from "@/src/sound/music/piece"
import { scoreOf } from "@/src/sound/music/score"

const countHeard = (piece: Piece, feeling: number) =>
  piece.parts.filter(({ heard }) => heard(feeling) > 0).length

describe("the castle's music", () => {
  it("is sparse in charcoal, and gains instruments as color returns", () => {
    const { castle } = pieces
    const counts = [0, 1 / 3, 2 / 3, 1].map((color) =>
      countHeard(castle, color),
    )
    expect(counts[0]).toBeLessThanOrEqual(castle.parts.length / 3)
    for (let i = 1; i < counts.length; i += 1) {
      expect(counts[i]).toBeGreaterThan(counts[i - 1])
    }
    expect(counts.at(-1)).toBe(castle.parts.length)
  })
})

describe("the boss's music", () => {
  it("gains instruments with each crack in the bell", () => {
    const [first, second, third] = [0, 0.5, 0.9].map((gone) =>
      countHeard(pieces.boss, gone),
    )
    expect(second).toBeGreaterThan(first)
    expect(third).toBeGreaterThan(second)
  })
})

describe.each(Object.entries<Piece>(pieces))("the piece %s", (_, piece) => {
  it("has notes that can be played, for every beat of its bars", () => {
    for (const { tune, over, chords } of piece.phrases) {
      expect(chords).toHaveLength(BARS)
      for (const lines of [tune, over ?? tune]) {
        for (const line of lines) expect(line.split(" ")).toHaveLength(BEATS)
        for (let place = 0; place < BARS * BEATS; place += 1) {
          const moment = { bar: Math.floor(place / BEATS), beat: place % BEATS }
          const note = noteAt(lines, moment)
          if (note) expect(note.pitch).toBeGreaterThan(20)
        }
      }
    }
  })
})

describe("what is played", () => {
  const newGame = () =>
    createGame({
      storage: { getItem: () => null, setItem: () => {} },
      seed: 5,
    })
  const toRun = (game: Game): Run => {
    for (let i = 0; i < 200 && game.screen.name !== "run"; i += 1) {
      game.step({ ...NO_BUTTONS, confirm: i % 2 === 0 })
    }
    if (game.screen.name !== "run") throw new Error("There is no run")
    return game.screen.run
  }

  it("goes by the color of the room", () => {
    const game = newGame()
    expect(scoreOf(game.screen)?.piece).toBe("pages")
    const run = toRun(game)
    run.rooms[run.at].color = 0.25
    expect(scoreOf(game.screen)).toEqual({ piece: "castle", feeling: 0.25 })
  })

  it("rises as the boss weakens, then has all the castle's color", () => {
    const game = newGame()
    const run = toRun(game)
    enterRoom(run, run.castle.boss, "left")
    expect(scoreOf(game.screen)).toEqual({ piece: "boss", feeling: 0 })
    const [lord] = run.rooms[run.at].foes
    // As if it had landed
    lord.safeSteps = 0
    lord.mood = "rest"
    hurtFoe(run, lord, lord.health / 2, 1)
    expect(scoreOf(game.screen)).toEqual({ piece: "boss", feeling: 0.5 })
    hurtFoe(run, lord, lord.health, 1)
    expect(scoreOf(game.screen)).toEqual({ piece: "castle", feeling: 1 })
  })

  it("falls silent with the hero", () => {
    const game = newGame()
    toRun(game).ending = "fallen"
    expect(scoreOf(game.screen)).toBeNull()
  })
})
