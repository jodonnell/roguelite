import { describe, expect, it } from "vitest"
import { SLAB } from "@/src/sim/furniture/looseSlab"
import { holeOf } from "@/src/sim/furniture/shyPot"
import { hourOf } from "@/src/sim/furniture/stoppedClock"
import { CELL } from "@/src/sim/grid"
import { rooms } from "@/src/sim/rooms"
import { ODDMENT_NAMES, type OddmentName } from "@/src/sim/secrets/names"
import { partsOf } from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { castleWith as castleWithWay, wayPiece } from "../hidden/find"
import { newRun, play } from "../play"
import { castleWith, goTo, standAt } from "./hide"

/** Has somebody there who never does anything, and whom no blow reaches. */
const startFight = (run: Run) => {
  const foe = createFoe("candleback", 900, 2 * CELL, 2 * CELL)
  Object.assign(foe, { heldSteps: 1e6, safeSteps: 1e6, homeY: 2 * CELL })
  run.rooms[run.at].foes = [foe]
  run.hero.safeSteps = 1e6
}
const endFight = (run: Run) => {
  run.rooms[run.at].foes = []
}

const strikeAt = (run: Run, { x, y }: { x: number; y: number }, by = 60) => {
  standAt(run, x - by, y)
  run.hero.facing = 1
  play(run, { attack: true }, 2)
  play(run, {}, 40)
}

/** A castle with this small secret, and the hero in its room. */
const oddmentIn = (kind: OddmentName) => {
  for (let seed = 1; seed < 200; seed += 1) {
    const recipe = ODDMENT_NAMES.filter((name) => name !== kind)
    const run = newRun({ seed, recipe })
    const laid = run.secrets.laid.find((one) => one.kind === kind)
    if (!laid) continue
    // The floor of a trap may not be there to stand on.
    const { template } = run.castle.rooms[laid.room]
    if (rooms[template].kind !== "hall") continue
    goTo(run, laid.room)
    run.hero.safeSteps = 1e6
    return { run, laid, piece: partsOf(run, laid)[0] }
  }
  throw new Error(`No castle has a ${kind}`)
}

describe("blows that fell in a fight", () => {
  it("are forgotten by the jar that nobody sees", () => {
    const { run, laid, piece } = oddmentIn("shadowJar")
    startFight(run)
    for (let i = 0; i < 3; i += 1) strikeAt(run, piece)
    endFight(run)
    for (let blows = 1; blows <= 3; blows += 1) {
      expect(laid.isSolved).toBe(false)
      strikeAt(run, piece)
    }
    expect(laid.isSolved).toBe(true)
  })

  it("nor does that jar remember a blow for long", () => {
    const { run, laid, piece } = oddmentIn("shadowJar")
    strikeAt(run, piece)
    play(run, {}, 600)
    strikeAt(run, piece)
    expect(laid.isSolved).toBe(false)
  })

  it("open no pot, and have none sulk", () => {
    const { run, laid } = castleWith("tellingWindow")
    goTo(run, laid.room)
    startFight(run)
    const all = partsOf(run, laid)
    for (const piece of all) strikeAt(run, piece)
    strikeAt(run, all[laid.answer])
    expect(laid.isSolved).toBe(false)
    endFight(run)
    strikeAt(run, all[laid.answer])
    expect(laid.isSolved).toBe(true)
  })

  it("light none of the panes that are struck in turn", () => {
    const { run, laid } = castleWith("inTurn")
    goTo(run, laid.room)
    startFight(run)
    for (const piece of partsOf(run, laid)) strikeAt(run, piece)
    expect(laid.isSolved).toBe(false)
    endFight(run)
    for (const piece of partsOf(run, laid)) strikeAt(run, piece)
    expect(laid.isSolved).toBe(true)
  })

  it("turn the pinwheels, but aren't what these wait for", () => {
    const { run, laid } = castleWith("pinwheels")
    goTo(run, laid.room)
    startFight(run)
    const all = partsOf(run, laid)
    for (const piece of all) strikeAt(run, piece)
    expect(all.every(({ spin }) => spin > 0)).toBe(true)
    endFight(run)
    play(run, {}, 5)
    expect(laid.isSolved).toBe(false)
    for (const piece of all) strikeAt(run, piece)
    expect(laid.isSolved).toBe(true)
  })

  it("move no clock on", () => {
    const { run, way } = castleWithWay("thirteenth")
    goTo(run, way.room)
    startFight(run)
    const clock = wayPiece(run, way)
    const hour = hourOf(clock)
    for (let i = 0; i < 4; i += 1) strikeAt(run, clock, 70)
    expect(hourOf(clock)).toBe(hour)
  })

  it("leave no picture hanging aside", () => {
    const { run, way } = castleWithWay("backOfPictures")
    goTo(run, way.room)
    startFight(run)
    const picture = wayPiece(run, way)
    strikeAt(run, picture)
    expect(picture.state).toBe("")
    endFight(run)
    for (let i = 0; i < 3 && picture.state === ""; i += 1) {
      standAt(run, picture.x - 60, picture.y)
      run.hero.facing = 1
      play(run, { jump: true }, 8)
      play(run, { attack: true }, 2)
      play(run, {}, 60)
    }
    expect(picture.state).toBe("aside")
  })

  it("nor do landings in a fight loosen a slab", () => {
    const { run, way } = castleWithWay("leaveOne")
    goTo(run, way.room)
    startFight(run)
    const slab = wayPiece(run, way)
    standAt(run, slab.x, slab.y - SLAB.height)
    const hop = () => {
      play(run, { jump: true }, 20)
      play(run, {}, 60)
    }
    for (let i = 0; i < 4; i += 1) hop()
    endFight(run)
    expect(slab.hits).toBe(0)
    hop()
    expect(slab.hits).toBe(1)
    expect(run.at).toBe(way.room)
    for (let i = 0; i < 3 && run.at === way.room; i += 1) hop()
    expect(run.at).toBe(way.to)
  })
})

describe("whoever never went near", () => {
  it("doesn't have the pot with feet go home", () => {
    const { run, laid, piece } = oddmentIn("shyPot")
    const { x } = piece
    const isLeft = piece.vx > 0
    standAt(run, piece.x + (isLeft ? -6 : 6) * CELL, piece.y)
    play(run, {}, 600)
    expect(piece.x).toBe(x)
    expect(laid.isSolved).toBe(false)
  })

  it("nor is it gone when one has run away out of its sight", () => {
    const { run, laid, piece } = oddmentIn("shyPot")
    standAt(run, piece.x, piece.y)
    play(run, {}, 90)
    const { x } = piece
    const standAside = (at: number) => {
      for (let i = 0; i < 400 && !laid.isSolved; i += 1) {
        standAt(run, at, piece.y)
        play(run, {}, 1)
      }
    }
    // Far over it, where it can't be seen from.
    for (let i = 0; i < 400; i += 1) {
      standAt(run, x, piece.y - 12 * CELL)
      play(run, {}, 1)
    }
    expect(piece.x).toBe(x)
    standAside(holeOf(piece) + piece.vx * 5 * CELL)
    expect(laid.isSolved).toBe(true)
  })

  it("nor does it set out for who walks about, and minds other things", () => {
    const { run, laid, piece } = oddmentIn("shyPot")
    standAt(run, piece.x, piece.y)
    play(run, {}, 90)
    standAt(run, holeOf(piece) + piece.vx * 5 * CELL, piece.y)
    for (let i = 0; i < 20; i += 1) {
      play(run, { left: i % 2 === 0, right: i % 2 === 1 }, 15)
    }
    expect(laid.isSolved).toBe(false)
  })

  it("is measured by no post that one only jumps past", () => {
    const { run, laid, piece } = oddmentIn("heightMarks")
    const pass = (from: number) => {
      standAt(run, piece.x + from * CELL, piece.y)
      play(run, { jump: true, right: from < 0, left: from > 0 }, 60)
      play(run, {}, 30)
    }
    for (const from of [-1.5, -2, -2.5, -3, -3.5]) pass(from)
    expect(laid.isSolved).toBe(false)
    standAt(run, piece.x, piece.y)
    play(run, {}, 2)
    play(run, { jump: true }, 60)
    expect(laid.isSolved).toBe(true)
  })
})
