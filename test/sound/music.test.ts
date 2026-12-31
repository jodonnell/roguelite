import { describe, expect, it } from "vitest"
import { createGame, type Game, type Screen } from "@/src/session/game"
import { NO_BUTTONS } from "@/src/session/buttons"
import { hurtFoe } from "@/src/sim/hurt"
import { rooms } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import { pieces } from "@/src/sound/music"
import { BARS, BEATS, noteAt, type Piece } from "@/src/sound/music/piece"
import { scoreOf } from "@/src/sound/music/score"
import { createOldFamily } from "@/test/sim/family"
import { enterBoss } from "@/test/sim/play"

const countHeard = (piece: Piece, feeling: number) =>
  piece.parts.filter(({ heard }) => heard(feeling) > 0).length

describe.each(["castle", "loft"] as const)("the castle's %s", (name) => {
  it("is sparse in charcoal, and gains instruments as color returns", () => {
    const piece = pieces[name]
    const counts = [0, 1 / 3, 2 / 3, 1].map((color) => countHeard(piece, color))
    expect(counts[0]).toBeLessThanOrEqual(piece.parts.length / 3)
    for (let i = 1; i < counts.length; i += 1) {
      expect(counts[i]).toBeGreaterThan(counts[i - 1])
    }
    expect(counts.at(-1)).toBe(piece.parts.length)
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
  const newGame = (seed = 5) => {
    const storage = { getItem: () => null, setItem: () => {} }
    const game = createGame({ storage, seed })
    game.legacy.family.push(...createOldFamily().family)
    return game
  }
  const toRun = (game: Game): Run => {
    for (let i = 0; i < 200 && game.screen.name !== "run"; i += 1) {
      game.step({ ...NO_BUTTONS, confirm: i % 2 === 0 })
    }
    if (game.screen.name !== "run") throw new Error("There is no run")
    return game.screen.run
  }

  it("is one piece for the pages, and another for the title", () => {
    const game = newGame()
    const { heir } = toRun(game)
    const title = { name: "title", choices: [] } as const
    expect(scoreOf(title)?.piece).toBe("daybreak")
    const page: Screen = { name: "upgrades", heir, chosen: "go", refusals: 0 }
    expect(scoreOf(page)?.piece).toBe("pages")
  })

  it("goes by the color of the room", () => {
    const game = newGame()
    const run = toRun(game)
    run.rooms[run.at].color = 0.25
    expect(scoreOf(game.screen)?.feeling).toBe(0.25)
  })

  it("stays the same all through a castle, but not in every castle", () => {
    const heard = [1, 2, 3, 4, 5, 6, 7, 8].map((seed) => {
      const game = newGame(seed)
      const run = toRun(game)
      const halls = run.castle.rooms.flatMap(({ template }, room) =>
        rooms[template].kind === "hall" ? room : [],
      )
      const names = halls.map((room) => {
        run.at = room
        return scoreOf(game.screen)?.piece
      })
      expect(new Set(names).size).toBe(1)
      return names[0]
    })
    expect(new Set(heard)).toEqual(new Set(["castle", "loft"]))
  })

  it("is calm where there is treasure", () => {
    const game = newGame()
    const run = toRun(game)
    run.at = run.castle.rooms.findIndex(
      ({ template }) => rooms[template].kind === "treasure",
    )
    expect(scoreOf(game.screen)?.piece).toBe("treasure")
  })

  it("rises as the boss weakens, then makes way for the light", () => {
    const game = newGame()
    const run = toRun(game)
    enterBoss(run, "bellChamber")
    expect(scoreOf(game.screen)).toEqual({ piece: "boss", feeling: 0 })
    const [lord] = run.rooms[run.at].foes
    // As if it had landed
    lord.safeSteps = 0
    lord.mood = "rest"
    hurtFoe(run, lord, lord.health / 5, 1)
    expect(scoreOf(game.screen)?.feeling).toBeGreaterThan(0)
    hurtFoe(run, lord, lord.health, 1)
    expect(scoreOf(game.screen)).toBeNull()
  })

  it.each([
    ["its bell cracks", "bellChamber"],
    ["a seam of hers bursts", "dryingLoft"],
  ] as const)("turns to the boss's next part when %s", (_, room) => {
    const game = newGame()
    const run = toRun(game)
    enterBoss(run, room)
    const [lord] = run.rooms[run.at].foes
    const playing = () => {
      const { feeling } = scoreOf(game.screen) ?? { feeling: 0 }
      return countHeard(pieces.boss, feeling)
    }
    const first = playing()
    lord.health = lord.health / 10
    expect(playing()).toBe(first)
    lord.cracks = 1
    const second = playing()
    expect(second).toBeGreaterThan(first)
    lord.cracks = 2
    expect(playing()).toBeGreaterThan(second)
  })

  it("falls silent with the hero", () => {
    const game = newGame()
    toRun(game).ending = "fallen"
    expect(scoreOf(game.screen)).toBeNull()
  })
})
