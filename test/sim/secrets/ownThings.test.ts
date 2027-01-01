import { describe, expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import { allFurniture } from "@/src/sim/furniture"
import { type FurnitureKind, type Piece } from "@/src/sim/furniture/piece"
import { CELL } from "@/src/sim/grid"
import { createRoom } from "@/src/sim/room"
import { type RoomName, rooms } from "@/src/sim/rooms"
import {
  readPicture,
  type RoomTemplate,
  trapsOf,
} from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { newRun, play, playUntil } from "../play"
import { standAt } from "./hide"

/** This room, with nobody left in it. */
const peaceIn = (name: RoomName): Run => {
  const run = newRun()
  const template: RoomTemplate = rooms[name]
  const plan = readPicture(template)
  const room = run.castle.rooms.length - 1
  Object.assign(run.castle.rooms[room], { template: name })
  run.rooms[room] = createRoom(
    plan,
    plan.doors,
    0,
    template.furniture,
    trapsOf(template),
  )
  run.rooms[room].foes = []
  enterRoom(run, room, 0)
  run.hero.safeSteps = 1e6
  return run
}
const startFight = (run: Run) => {
  const foe = createFoe("candleback", 900, 2 * CELL, 2 * CELL)
  Object.assign(foe, { heldSteps: 1e6, safeSteps: 1e6 })
  run.rooms[run.at].foes = [foe]
}
const piecesOf = (run: Run) =>
  run.rooms[run.at].pieces.toSorted((a, b) => a.homeX - b.homeX)
const kindOf = (piece: Piece): FurnitureKind => allFurniture()[piece.kind]
const isFound = (events: Run["events"]) =>
  events.some((event) => event.type === "ownThing" && event.what === "found")
const standOn = (run: Run, piece: Piece, which = 0) => {
  const ledge = kindOf(piece).ledges!(piece, run)[which]
  standAt(run, (ledge.left + ledge.right) / 2, ledge.y)
}

describe("the letter that looks for its word", () => {
  const type = (run: Run, order: readonly number[]) =>
    order.flatMap((key) => {
      const { homeX, homeY } = piecesOf(run)[key]
      standAt(run, homeX - 1.6 * CELL, homeY)
      run.hero.facing = 1
      const events = play(run, { attack: true }, 2)
      return [...events, ...play(run, {}, 90)]
    })
  // D, E, A, R, M, E
  const WORD = [0, 3, 1, 2, 4]

  it("is glad of the right one, with either E", () => {
    const run = peaceIn("writingMachine")
    expect(isFound(type(run, WORD))).toBe(true)
    const other = peaceIn("writingMachine")
    expect(isFound(type(other, [0, 3, 5, 2, 4]))).toBe(true)
  })

  it("begins anew after a wrong letter", () => {
    const run = peaceIn("writingMachine")
    expect(isFound(type(run, [0, 3, 2, 1, 4]))).toBe(false)
    expect(isFound(type(run, WORD))).toBe(true)
  })

  it("pays only once", () => {
    const run = peaceIn("writingMachine")
    type(run, WORD)
    expect(isFound(type(run, WORD))).toBe(false)
  })

  it("has no ear for it in a fight", () => {
    const run = peaceIn("writingMachine")
    startFight(run)
    expect(isFound(type(run, WORD))).toBe(false)
  })
})

describe("the sum that won't come out", () => {
  /** Strikes the tag at the other end of where they lie, from on top of them or below. */
  const slide = (run: Run, which: number, isOnTop: boolean) => {
    const piece = piecesOf(run)[which]
    if (isOnTop) standOn(run, piece)
    else standAt(run, 2 * CELL, 16 * CELL)
    kindOf(piece).struck!(piece, run, piece.turn < 0.5 ? 1 : -1, 0)
    return play(run, {}, 60)
  }

  it("counts whoever rides on the beads of both rods", () => {
    const run = peaceIn("countingRoom")
    expect(isFound(slide(run, 0, true))).toBe(false)
    expect(isFound(slide(run, 1, true))).toBe(true)
  })

  it("doesn't count the same rod twice, or who stays on the floor", () => {
    const run = peaceIn("countingRoom")
    slide(run, 0, true)
    expect(isFound(slide(run, 0, true))).toBe(false)
    expect(isFound(slide(run, 1, false))).toBe(false)
  })
})

describe("the days of the calendar", () => {
  const leavesOf = (run: Run) => run.rooms[run.at].leaves
  const rowsOf = (run: Run) => [...new Set(leavesOf(run).map(({ row }) => row))]
  const standOnRow = (run: Run, row: number) => {
    const leaf = leavesOf(run).find((one) => one.row === row)!
    standAt(run, (leaf.column + leaf.length / 2) * CELL, row * CELL)
    return play(run, {}, 3)
  }

  it("are all torn off by who falls from the first to the last", () => {
    const run = peaceIn("tornDays")
    const events = rowsOf(run).map((row) => standOnRow(run, row))
    expect(events.map(isFound)).toEqual(
      events.map((_, i, { length }) => i === length - 1),
    )
  })

  it("begin again for who stands on anything else in between", () => {
    const run = peaceIn("tornDays")
    const [first, ...rest] = rowsOf(run)
    standOnRow(run, first)
    standAt(run, 2 * CELL, 34 * CELL)
    play(run, {}, 3)
    expect(rest.some((row) => isFound(standOnRow(run, row)))).toBe(false)
  })
})

describe("the best page of the diary", () => {
  it("is read by who stands still on it, and by nobody who walks", () => {
    const run = peaceIn("pageWell")
    const [page] = piecesOf(run).filter(({ kind }) => kind === "diary")
    standOn(run, page)
    const walked = Array.from({ length: 8 }, (_, i) =>
      play(run, i % 2 ? { left: true } : { right: true }, 30),
    ).flat()
    expect(isFound(walked)).toBe(false)
    expect(isFound(play(run, {}, 300))).toBe(true)
  })
})

describe("the tower that counts blows", () => {
  const strikeTwelve = (run: Run, clock: Piece) => {
    clock.vy = 11
    kindOf(clock).struck!(clock, run, 1, 0)
  }

  it("is glad of who goes up with its weight", () => {
    const run = peaceIn("pendulumLoft")
    const clock = piecesOf(run).find(({ kind }) => kind === "towerClock")!
    standOn(run, clock, clock.spin === 0 ? 0 : 1)
    strikeTwelve(run, clock)
    expect(isFound(play(run, {}, 200))).toBe(true)
  })

  it("doesn't mind who goes down, or stays where it is", () => {
    const run = peaceIn("pendulumLoft")
    const clock = piecesOf(run).find(({ kind }) => kind === "towerClock")!
    standOn(run, clock, clock.spin === 0 ? 1 : 0)
    strikeTwelve(run, clock)
    expect(isFound(play(run, {}, 200))).toBe(false)
    playUntil(run, () => clock.state === "")
    standAt(run, 16 * CELL, 50 * CELL)
    strikeTwelve(run, clock)
    expect(isFound(play(run, {}, 200))).toBe(false)
  })
})

describe("the page that refers to itself", () => {
  const FLOOR = 16 * CELL
  const TOP = 4 * CELL
  const kneelAt = (run: Run, x: number, y: number) => {
    standAt(run, x, y)
    play(run, {}, 1)
    return play(run, { down: true }, 60)
  }

  it("is found by who looks below first, and then above", () => {
    const run = peaceIn("margin")
    expect(isFound(kneelAt(run, 10 * CELL, FLOOR))).toBe(false)
    expect(isFound(kneelAt(run, 14 * CELL, TOP))).toBe(true)
  })

  it("isn't by who begins above, or only stands there", () => {
    const run = peaceIn("margin")
    expect(isFound(kneelAt(run, 14 * CELL, TOP))).toBe(false)
    standAt(run, 10 * CELL, FLOOR)
    play(run, {}, 60)
    expect(isFound(kneelAt(run, 14 * CELL, TOP))).toBe(false)
  })
})

describe("the mirror that is polite", () => {
  it("bows to who bows to it, and to nobody who is far off", () => {
    const run = peaceIn("contraryRoom")
    standAt(run, 9 * CELL, 14 * CELL)
    expect(isFound(play(run, { down: true }, 120))).toBe(false)
    standAt(run, 16 * CELL, 19 * CELL)
    expect(isFound(play(run, { down: true }, 120))).toBe(true)
  })
})

describe("the fleet that is overdue", () => {
  const MAST = { x: 50 * CELL, y: 4 * CELL }
  const light = (run: Run) => {
    const [lamp] = piecesOf(run).filter(({ kind }) => kind === "lighthouse")
    kindOf(lamp).struck!(lamp, run, 1, 0)
    return play(run, {}, 3)
  }
  const climbUp = (run: Run) => {
    standAt(run, MAST.x, MAST.y)
    return play(run, {}, 3)
  }

  it("has somebody in the crow's nest who sees the light", () => {
    const run = peaceIn("paperBridge")
    expect(isFound(light(run))).toBe(false)
    expect(isFound(climbUp(run))).toBe(true)
  })

  it("sees nothing while the lamp was never lit", () => {
    expect(isFound(climbUp(peaceIn("paperBridge")))).toBe(false)
  })
})

describe("the sentence without an end", () => {
  const kneelAt = (run: Run, column: number) => {
    standAt(run, column * CELL, 13 * CELL)
    return play(run, { down: true }, 60)
  }

  it("is glad of a full stop, where it ends", () => {
    const run = peaceIn("runOn")
    expect(isFound(kneelAt(run, 5))).toBe(false)
    expect(isFound(kneelAt(run, 92))).toBe(true)
  })
})

describe("the hour that never comes", () => {
  // Twelve, three, six and nine.
  const ROUND = [
    [32, 4],
    [46, 14],
    [32, 31],
    [17, 15],
  ]
  const goRound = (run: Run, ways: readonly number[][]) =>
    ways.flatMap(([column, row]) => {
      standAt(run, column * CELL, row * CELL)
      return play(run, {}, 2)
    })

  it("comes for who goes all the way round with the hand", () => {
    const run = peaceIn("quarterPast")
    expect(isFound(goRound(run, ROUND))).toBe(false)
    expect(isFound(goRound(run, ROUND.slice(0, 1)))).toBe(true)
  })

  it("doesn't for who goes round against it", () => {
    const run = peaceIn("quarterPast")
    const back = [...ROUND, ...ROUND].toReversed()
    expect(isFound(goRound(run, back))).toBe(false)
  })
})
