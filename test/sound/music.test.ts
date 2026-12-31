import { describe, expect, it } from "vitest"
import { createGame, type Game, type Screen } from "@/src/session/game"
import { NO_BUTTONS } from "@/src/session/buttons"
import { hurtFoe } from "@/src/sim/hurt"
import { rooms } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import { pieces } from "@/src/sound/music"
import {
  type Mood,
  chordAt,
  noteAt,
  type Piece,
  STEPS,
} from "@/src/sound/music/piece"
import { scoreOf } from "@/src/sound/music/score"
import type { Stage, Struck } from "@/src/sound/music/stage"
import { enterBoss } from "@/test/sim/play"

const plain = { phase: "fight", force: 0, color: 0, turn: 0 } as const

type Heard = Readonly<{
  part: string
  loud: number
  pitch: number
  seconds?: number
}>
/** All notes that a piece plays in so many bars of a phase. */
const playedIn = (piece: Piece, mood: Partial<Mood>, bars = 48): Heard[] => {
  const notes: Heard[] = []
  let part = ""
  const stage = {
    strike: (_at: number, _name: string, note: Struck) =>
      notes.push({ part, ...note }),
    sing: (_name: string, note: Struck) => notes.push({ part, ...note }),
  } as unknown as Stage
  const now = { ...plain, ...mood }
  for (let past = 0; past < bars * STEPS; past += 1) {
    const [bar, step] = [Math.floor(past / STEPS), past % STEPS]
    const moment = { mood: now, bar, step, past, pace: piece.pace }
    for (const one of piece.parts) {
      part = one.name
      const loud = one.heard(now)
      if (loud > 0) one.play(stage, 1, moment, loud)
    }
  }
  return notes
}
const partsIn = (piece: Piece, mood: Partial<Mood>, bars?: number) =>
  new Set(playedIn(piece, mood, bars).map(({ part }) => part)).size
const loudIn = (piece: Piece, mood: Partial<Mood>, bars?: number) =>
  playedIn(piece, mood, bars).reduce((sum, { loud }) => sum + loud, 0)

const CASTLES = ["ashes", "breathing", "below"] as const
const LINE_LENGTHS = [4, 8, 16]
const PHASES = ["calm", "fight", "won", "apart"] as const

describe.each(CASTLES)("the castle's %s", (name) => {
  const piece = pieces[name]
  it("grows with a fight, and sooner the harder that is", () => {
    const [soon, later] = [1, 12].map((bars) => partsIn(piece, {}, bars))
    expect(later).toBeGreaterThan(soon)
    const [easy, hard] = [0, 1].map((force) => loudIn(piece, { force }, 2))
    expect(hard).toBeGreaterThan(easy)
  })

  it("gets fuller in the calm as color returns", () => {
    const [grey, painted] = [0, 1].map((color) =>
      loudIn(piece, { phase: "calm", color }),
    )
    expect(painted).toBeGreaterThan(grey)
  })

  it("is quieter where nobody fights", () => {
    const calm = loudIn(piece, { phase: "calm", color: 1 })
    expect(calm).toBeLessThan(loudIn(piece, {}) / 2)
  })
})

describe.each(Object.entries<Piece>(pieces))("the piece %s", (_, piece) => {
  it("has notes and chords that can be played, in every bar", () => {
    const { round, chords } = piece
    for (const [bar, marks] of round.entries()) {
      expect(LINE_LENGTHS).toContain(marks.split(" ").length)
      const { notes, bars } = chordAt(chords, bar)
      expect(notes.length).toBeGreaterThan(1)
      expect(bars).toBeGreaterThan(0)
    }
    const notes = Array.from({ length: round.length * STEPS }, (_, place) =>
      noteAt(round, { bar: Math.floor(place / STEPS), step: place % STEPS }),
    ).filter((note) => note !== null)
    expect(notes.length).toBeGreaterThan(round.length)
  })

  it("plays nothing but what can be played, in any mood", () => {
    const notes = PHASES.flatMap((phase) =>
      [0, 1, 2].flatMap((turn) =>
        playedIn(piece, { phase, force: 1, color: 1, turn }),
      ),
    )
    expect(notes.length).toBeGreaterThan(0)
    for (const { loud, pitch, seconds = 1 } of notes) {
      for (const value of [loud, pitch, seconds]) {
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

  /** The hero, in a room with foes, who are all close by. */
  const toFoes = (run: Run) => {
    run.at = run.rooms.findIndex(({ foes, siege }) => foes.length > 1 && !siege)
    const room = run.rooms[run.at]
    expect(room).toBeDefined()
    const { x, y } = run.hero
    for (const foe of room.foes) Object.assign(foe, { x, y })
    return room
  }

  it("gets heavy where there are foes, and opens up when all have fallen", () => {
    const game = newGame()
    const room = toFoes(toRun(game))
    const { force } = scoreOf(game.screen)!
    expect(scoreOf(game.screen)?.phase).toBe("fight")
    room.foes.length = 1
    expect(scoreOf(game.screen)?.phase).toBe("fight")
    expect(scoreOf(game.screen)?.force).toBeLessThan(force)
    room.foes.length = 0
    room.color = 1
    expect(scoreOf(game.screen)).toMatchObject({ phase: "won", color: 1 })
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
    expect(scoreOf(game.screen)).toMatchObject({ phase: "fight", force: 0 })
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
