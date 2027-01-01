import { describe, expect, it } from "vitest"
import { taleOf } from "@/src/session/belfry"
import { createGame, type Game, type Screen } from "@/src/session/game"
import { NO_BUTTONS } from "@/src/session/buttons"
import { NO_INPUT } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"
import { beginWay } from "@/src/sim/way"
import { type Piece, pieces } from "@/src/sound/music"
import { scoreOf } from "@/src/sound/music/score"
import type { Line } from "@/src/sound/music/written"
import { pitchOf } from "@/src/sound/scale"
import type { GroupName } from "@/src/sound/strings/orchestra"
import { createFoe } from "@/src/sim/stepFoes"
import { createOldFamily } from "@/test/sim/family"
import { enterBoss } from "@/test/sim/play"

describe.each(Object.entries<Piece>(pieces))("the piece %s", (_, piece) => {
  const { music, ways } = piece
  it("has only notes that there are, within what its players can reach", () => {
    // The lowest string of each, and nothing so high that it would be shrill.
    const LOWEST: Readonly<Record<GroupName, string>> = {
      violins: "G3",
      violin: "G3",
      violas: "C3",
      viola: "C3",
      celli: "C2",
      cello: "C2",
    }
    for (const [name, { group, notes }] of Object.entries<Line>(music.lines)) {
      const swap = piece.swaps?.[name]
      for (const [, note] of notes) {
        for (const [who, times] of [
          [group, 1],
          [swap?.group ?? group, swap?.times ?? 1],
        ] as const) {
          const pitch = pitchOf(note) * times
          expect(pitch).toBeGreaterThan(pitchOf(LOWEST[who]) * 0.99)
          expect(pitch).toBeLessThan(pitchOf("F6"))
        }
      }
    }
  })

  it("has its lines in the order of time, and nobody plays two notes at once", () => {
    for (const { notes } of Object.values<Line>(music.lines)) {
      for (const [i, [beat]] of notes.slice(1).entries()) {
        const [before, , beats] = notes[i]
        expect(beat).toBeGreaterThan(before)
        expect(beat).toBeGreaterThan(before + beats - 1)
      }
    }
  })

  it("goes only over beats that it has", () => {
    const lines = Object.values<Line>(music.lines)
    const ends = lines.flatMap(({ notes }) => notes.map(([beat]) => beat))
    for (const { legs, again } of ways) {
      expect(legs[again]).toBeDefined()
      for (const leg of legs) {
        if ("rest" in leg) continue
        expect(leg.to).toBeGreaterThan(leg.from)
        expect(leg.from).toBeLessThan(Math.max(...ends))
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

  /** The rooms that are not the boss's, from the nearest to the farthest. */
  const byDistance = ({ castle }: Run) =>
    castle.rooms
      .map((_, room) => room)
      .filter((room) => room !== castle.boss && room !== castle.lodger)
      .toSorted((a, b) => castle.rooms[a].away - castle.rooms[b].away)
  const enter = (run: Run, room: number) => {
    run.at = room
    run.rooms[room].isVisited = true
  }

  it("is the same on the title and on the pages", () => {
    const game = newGame()
    const { ringer } = toRun(game)
    const title = {
      name: "title",
      choices: [],
      kept: null,
      isAsking: false,
    } as const
    const page: Screen = { name: "upgrades", ringer, chosen: "go", refusals: 0 }
    expect(scoreOf(title)).toEqual(scoreOf(page))
  })

  it("goes by the color of the room", () => {
    const game = newGame()
    const run = toRun(game)
    run.rooms[run.at].color = 0.25
    expect(scoreOf(game.screen)?.color).toBe(0.25)
  })

  it("is another piece deep in the castle, and stays that on the way back", () => {
    const game = newGame()
    const run = toRun(game)
    const rooms = byDistance(run)
    expect(scoreOf(game.screen)?.piece).toBe("castle")
    const last = run.lordDoors.find(({ to }) => to === run.castle.boss)!.room
    enter(
      run,
      rooms.findLast((room) => room !== last)!,
    )
    expect(scoreOf(game.screen)?.piece).toBe("deeper")
    enter(run, rooms[0])
    expect(scoreOf(game.screen)?.piece).toBe("deeper")
  })

  it("has more weight the more foes there are, and none once they fell", () => {
    const game = newGame()
    const run = toRun(game)
    const room = run.rooms[run.at]
    const { x, y } = run.hero
    const weightWith = (count: number) => {
      room.foes = Array.from({ length: count }, (_, id) =>
        createFoe("biter", id, x, y),
      )
      return scoreOf(game.screen)?.weight ?? 0
    }
    const [none, one, three] = [0, 1, 3].map(weightWith)
    expect(none).toBe(0)
    expect(one).toBeGreaterThan(none)
    expect(three).toBeGreaterThan(one)
  })

  it.each([
    ["bellChamber", "boss"],
    ["dryingLoft", "stairs"],
    ["weighHouse", "oneNote"],
    ["recordHall", "oneNote"],
  ] as const)(
    "goes on with each crack of the boss of the %s, and then goes home",
    (room, piece) => {
      const game = newGame()
      const run = toRun(game)
      enterBoss(run, room)
      const [lord] = run.rooms[run.at].foes
      const parts = [0, 1, 2].map((cracks) => {
        lord.cracks = cracks
        return scoreOf(game.screen)?.part
      })
      expect(scoreOf(game.screen)?.piece).toBe(piece)
      expect(parts).toEqual([0, 1, 2])
      run.ending = "won"
      expect(scoreOf(game.screen)?.piece).toBe("home")
    },
  )

  it("keeps the last part for the last lord, if another lodges on the way", () => {
    const game = newGame()
    const run = toRun(game)
    enterBoss(run, "bellChamber")
    run.rooms[run.at].foes[0].cracks = 2
    const last = scoreOf(game.screen)!.part
    run.castle = { ...run.castle, lodger: run.at, boss: run.at + 1 }
    expect(scoreOf(game.screen)!.part).toBeLessThan(last)
  })

  it("keeps it for the lord of the last part, too", () => {
    const game = newGame()
    const run = toRun(game)
    enterBoss(run, "bellChamber")
    run.rooms[run.at].foes[0].cracks = 2
    const last = scoreOf(game.screen)!.part
    run.last = run.part + 1
    expect(scoreOf(game.screen)!.part).toBeLessThan(last)
  })

  it("has a duet for two, which goes on once one of them is alone", () => {
    const game = newGame()
    const run = toRun(game)
    enterBoss(run, "organLoft")
    expect(scoreOf(game.screen)).toMatchObject({ piece: "heels", part: 0 })
    const { foes } = run.rooms[run.at]
    foes.splice(
      foes.findIndex(({ kind }) => kind === "treble"),
      1,
    )
    const [left] = foes
    left.isAlone = true
    expect(scoreOf(game.screen)).toMatchObject({ piece: "heels", part: 2 })
  })

  it("has a piece for each part of the castle from the second on", () => {
    const game = newGame()
    const run = toRun(game)
    const pieces = [0, 1, 2, 3, 4].map((part) => {
      run.part = part
      return scoreOf(game.screen)?.piece
    })
    expect(new Set(pieces).size).toBe(5)
    expect(pieces[0]).toBe("castle")
  })

  it("turns to the light in the belfry with the last pane", () => {
    const game = newGame()
    const run = toRun(game)
    run.ending = "won"
    const winner = game.legacy.family[0]
    const tale = taleOf([...game.legacy.family, { ...winner, hasWon: true }])
    const last = tale.beats.find(({ what }) => what === "last")!
    const scoreAt = (steps: number) =>
      scoreOf({ name: "belfry", run, tale, steps, since: 0, part: null })
    expect(scoreAt(last.to - 1)).toMatchObject({ piece: "end", part: 0 })
    expect(scoreAt(last.to)).toMatchObject({ piece: "end", part: 1 })
    expect(scoreAt(tale.ends)).toMatchObject({ piece: "end", part: 1 })
  })

  it("rises in the room before the lord, and nowhere else", () => {
    const game = newGame()
    const run = toRun(game)
    const isRising = () => scoreOf(game.screen)?.part === 1
    const before = run.lordDoors.find(({ to }) => to === run.castle.boss)!.room
    for (const room of byDistance(run)) {
      enter(run, room)
      expect(isRising()).toBe(room === before)
    }
  })

  it("is silent as the great door opens, and until the lord stirs", () => {
    const game = newGame()
    const run = toRun(game)
    const door = run.lordDoors.find(({ to }) => to === run.castle.boss)!
    enter(run, door.room)
    expect(scoreOf(game.screen)?.isStill).toBeUndefined()
    door.state = "opening"
    const opening = scoreOf(game.screen)
    enter(run, run.castle.boss)
    expect(scoreOf(game.screen)?.piece).toBe(opening?.piece)
    for (const score of [opening, scoreOf(game.screen)]) {
      expect(score?.isStill).toBe(true)
    }
    run.rooms[run.at].foes[0].mood = "windup"
    expect(scoreOf(game.screen)?.isStill).toBeUndefined()
  })

  it("leaves the bell of the basket alone, and then there is the way home", () => {
    const game = newGame()
    const run = toRun(game)
    run.homeward.ride = { piece: 0, steps: 1, held: NO_INPUT }
    expect(scoreOf(game.screen)).toMatchObject({
      piece: "cameHome",
      isStill: true,
    })
    run.ending = "home"
    expect(scoreOf(game.screen)?.piece).toBe("cameHome")
    expect(scoreOf(game.screen)?.isStill).toBeUndefined()
  })

  it("is silent in the hall of a fallen lord", () => {
    const game = newGame()
    const run = toRun(game)
    run.part = 1
    const own = scoreOf(game.screen)?.piece
    enterBoss(run, "organLoft")
    beginWay(run)
    run.part = 1
    run.rooms[run.at].foes = []
    const won = scoreOf(game.screen)
    expect(won).toMatchObject({ piece: own, closes: true, isStill: true })
  })

  it("ends with the hero in a fight with a lord that has a piece", () => {
    const game = newGame()
    const run = toRun(game)
    enterBoss(run, "dryingLoft")
    run.ending = "fallen"
    expect(scoreOf(game.screen)).toMatchObject({
      piece: "stairs",
      hasFallen: true,
    })
  })

  it("falls silent with the hero", () => {
    const game = newGame()
    toRun(game).ending = "fallen"
    expect(scoreOf(game.screen)).toBeNull()
  })
})
