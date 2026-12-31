import { describe, expect, it } from "vitest"
import { createGame, type Game, type Screen } from "@/src/session/game"
import { NO_BUTTONS } from "@/src/session/buttons"
import { hurtFoe } from "@/src/sim/hurt"
import { rooms } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import { pieces } from "@/src/sound/music"
import {
  APART_STEPS,
  BARS,
  type Mood,
  noteAt,
  type Piece,
  STEPS,
} from "@/src/sound/music/piece"
import { scoreOf } from "@/src/sound/music/score"
import type { Hit, Stage } from "@/src/sound/music/stage"
import { enterBoss } from "@/test/sim/play"

const plain = { phase: "drop", force: 0, color: 0, turn: 0 } as const
const heardIn = (piece: Piece, mood: Partial<Mood>) =>
  piece.parts.filter(({ heard }) => heard({ ...plain, ...mood }) > 0).length

const CASTLES = ["panes", "escapement", "undercroft"] as const
const LINE_LENGTHS = [4, 8, 16]

describe.each(CASTLES)("the castle's %s", (name) => {
  const piece = pieces[name]
  it("has more to be heard the harder the fight is", () => {
    const [one, some, many] = [0.1, 0.5, 1].map((force) =>
      heardIn(piece, { force }),
    )
    expect(some).toBeGreaterThan(one)
    expect(many).toBeGreaterThan(some)
  })

  it("gets fuller in the calm as color returns", () => {
    const [grey, painted] = [0, 1].map((color) =>
      heardIn(piece, { phase: "calm", color }),
    )
    expect(painted).toBeGreaterThan(grey)
  })
})

describe.each(Object.entries<Piece>(pieces))("the piece %s", (_, piece) => {
  it("has notes that can be played, for every step of its bars", () => {
    const { hook, chords } = piece
    expect(chords).toHaveLength(BARS)
    expect(hook).toHaveLength(BARS)
    for (const bar of hook) {
      expect(LINE_LENGTHS).toContain(bar.split(" ").length)
    }
    const notes = Array.from({ length: BARS * STEPS }, (_, place) =>
      noteAt(hook, { bar: Math.floor(place / STEPS), step: place % STEPS }),
    ).filter((note) => note !== null)
    expect(notes.length).toBeGreaterThan(BARS)
  })

  it("plays nothing but what can be played, in any mood", () => {
    const hits: Hit[] = []
    const stage = {
      hit: (_at: number, _place: string, _name: string, hit: Hit) =>
        hits.push(hit),
      push() {},
    } as unknown as Stage
    for (const phase of ["calm", "break", "drop", "bright", "apart"] as const) {
      for (const turn of [0, 1, 2]) {
        const mood = { phase, force: 1, color: 1, turn }
        const all = phase === "apart" ? APART_STEPS : 32 * STEPS
        for (let past = 0; past < all; past += 1) {
          const [bar, step] = [Math.floor(past / STEPS), past % STEPS]
          const left = all - past
          const moment = { mood, bar, step, past, left, pace: piece.pace }
          for (const part of piece.parts) {
            const loud = part.heard(mood)
            if (loud > 0) part.play(stage, 1, moment, loud)
          }
        }
      }
    }
    expect(hits.length).toBeGreaterThan(0)
    for (const { loud, rate = 1, pitch = 1, seconds = 1 } of hits) {
      for (const value of [loud, rate, pitch, seconds]) {
        expect(value).toBeGreaterThan(0)
        expect(value).toBeLessThan(5000)
      }
    }
  })
})

describe("what is played", () => {
  const newGame = (seed = 5) =>
    createGame({
      storage: { getItem: () => null, setItem: () => {} },
      seed,
    })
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
    const title = { name: "title" } as const
    expect(scoreOf(title)?.piece).toBe("daybreak")
    const page: Screen = { name: "upgrades", heir, chosen: "go", refusals: 0 }
    expect(scoreOf(page)?.piece).toBe("pages")
  })

  /** The hero, in a room where foes are to be seen. */
  const toFoes = (run: Run) => {
    run.at = run.rooms.findIndex(
      ({ foes, screens, siege }) =>
        foes.length > 1 && screens.length === 1 && !siege,
    )
    const room = run.rooms[run.at]
    expect(room).toBeDefined()
    return room
  }

  it("drops where there are foes, and opens up when all have fallen", () => {
    const game = newGame()
    const room = toFoes(toRun(game))
    const { force } = scoreOf(game.screen)!
    expect(scoreOf(game.screen)?.phase).toBe("drop")
    room.foes.length = 1
    expect(scoreOf(game.screen)?.phase).toBe("drop")
    expect(scoreOf(game.screen)?.force).toBeLessThan(force)
    room.foes.length = 0
    room.color = 1
    expect(scoreOf(game.screen)).toMatchObject({ phase: "bright", color: 1 })
  })

  it("is calm where nobody ever was", () => {
    const game = newGame()
    const run = toRun(game)
    run.at = run.rooms.findIndex(({ lostFoes }) => lostFoes === 0)
    expect(scoreOf(game.screen)?.phase).toBe("calm")
  })

  it("stays the same all through a castle, but not in every castle", () => {
    const heard = Array.from({ length: 12 }, (_, seed) => {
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
    expect(new Set(heard)).toEqual(new Set(CASTLES))
  })

  it("is calm where there is treasure", () => {
    const game = newGame()
    const run = toRun(game)
    run.at = run.castle.rooms.findIndex(
      ({ template }) => rooms[template].kind === "treasure",
    )
    expect(scoreOf(game.screen)).toMatchObject({
      piece: "treasure",
      phase: "calm",
    })
  })

  it("waits until the boss is there, rises as it weakens, and ends", () => {
    const game = newGame()
    const run = toRun(game)
    enterBoss(run, "bellChamber")
    expect(scoreOf(game.screen)).toMatchObject({ piece: "duel", phase: "calm" })
    const [lord] = run.rooms[run.at].foes
    // As if it had landed
    lord.safeSteps = 0
    lord.mood = "rest"
    expect(scoreOf(game.screen)).toMatchObject({ phase: "drop", force: 0 })
    hurtFoe(run, lord, lord.health / 5, 1)
    expect(scoreOf(game.screen)?.force).toBeGreaterThan(0)
    hurtFoe(run, lord, lord.health, 1)
    expect(scoreOf(game.screen)).toBeNull()
  })

  it.each([
    ["its bell cracks", "bellChamber"],
    ["a seam of hers bursts", "dryingLoft"],
  ] as const)("turns when %s", (_, room) => {
    const game = newGame()
    const run = toRun(game)
    enterBoss(run, room)
    const [lord] = run.rooms[run.at].foes
    const turn = () => scoreOf(game.screen)?.turn
    const first = turn()
    lord.health = lord.health / 10
    expect(turn()).toBe(first)
    lord.cracks = 1
    expect(turn()).toBeGreaterThan(first!)
  })

  it("falls apart with the hero", () => {
    const game = newGame()
    toRun(game).ending = "fallen"
    expect(scoreOf(game.screen)?.phase).toBe("apart")
  })
})
