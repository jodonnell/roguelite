import { describe, expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import { vespergilt } from "@/src/sim/foes/vespergilt"
import { NO_HOARD, takeFrom } from "@/src/sim/hunter/hoard"
import { isHere } from "@/src/sim/hunter/hunter"
import { hurtFoe } from "@/src/sim/hurt"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { emptyCastle, huntOf } from "./hunts"

const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8]
const HELD = takeFrom(NO_HOARD, { hero: "miller", name: "Ada", gold: 200 })
const MINUTE = 60 * STEPS_PER_SECOND

const bellsIn = (run: Run) =>
  run.rooms.flatMap(({ pieces }, room) =>
    pieces.flatMap((piece) =>
      piece.kind === "purseBell" ? [{ room, piece }] : [],
    ),
  )

/** The hero stands before the bell, and the hunter is wherever it is. */
const beforeBell = (seed: number, hoard = HELD) => {
  const run = emptyCastle({ seed, hoard })
  const [bell] = bellsIn(run)
  if (!bell) throw new Error("There is no bell")
  const { room, piece } = bell
  enterRoom(run, room, run.castle.rooms[room].exits[0].door)
  Object.assign(run.hero, {
    x: piece.x - 70,
    y: piece.y,
    facing: 1,
    isGrounded: true,
  })
  return { run, piece, hunter: huntOf(run) }
}

const ring = (run: Run) => {
  play(run, { attack: true }, 20)
  return play(run, {}, 1)
}

describe("the bell of the hunter", () => {
  it("is there only while that holds something of the family's", () => {
    for (const seed of SEEDS) {
      expect(bellsIn(emptyCastle({ seed, hoard: HELD }))).toHaveLength(1)
      expect(bellsIn(emptyCastle({ seed }))).toHaveLength(0)
    }
  })

  it("leaves all else in the castle as it was", () => {
    const [run, other] = [HELD, NO_HOARD].map((hoard) =>
      emptyCastle({ seed: 3, hoard }),
    )
    const piecesOf = ({ rooms }: Run) =>
      rooms.map(({ pieces }) =>
        pieces.map(({ kind }) => kind).filter((kind) => kind !== "purseBell"),
      )
    expect(piecesOf(run)).toEqual(piecesOf(other))
    expect(run.random).toBe(other.random)
  })

  it("calls it from wherever it is, and it comes", () => {
    for (const seed of SEEDS) {
      const { run, hunter } = beforeBell(seed)
      ring(run)
      expect(hunter.mood).toBe("hunts")
      playUntil(run, isHere, {}, MINUTE / 3)
      playUntil(run, () => hunter.foe.attack === "dons", {}, MINUTE)
    }
  })

  it("doesn't let anybody wait, nor has it there before it is heard", () => {
    for (const seed of SEEDS) {
      const { run, hunter } = beforeBell(seed)
      if (hunter.room === run.at) continue
      ring(run)
      const began = run.step
      playUntil(run, isHere, {}, 7 * STEPS_PER_SECOND)
      expect(run.step - began).toBeGreaterThan(STEPS_PER_SECOND)
    }
  })

  it("has it stay to the end, however much it loses", () => {
    const { run, hunter } = beforeBell(2)
    ring(run)
    const { foe } = hunter
    playUntil(run, () => foe.attack === "stands", {}, MINUTE)
    hurtFoe(run, foe, vespergilt.health * 0.7, 1)
    play(run, {}, STEPS_PER_SECOND)
    expect(hunter.mood).toBe("hunts")
  })

  it("can be rung again if that was shaken off, but not while it comes", () => {
    const { run, hunter } = beforeBell(1)
    ring(run)
    const { hunts } = hunter
    ring(run)
    expect(hunter.hunts).toBe(hunts)
    hunter.mood = "prowls"
    play(run, {}, STEPS_PER_SECOND)
    ring(run)
    expect(hunter.hunts).toBe(hunts + 1)
  })

  it("is silent once that is beaten", () => {
    const { run, hunter } = beforeBell(1)
    hunter.isBeaten = true
    const events = ring(run)
    expect(events.some(({ type }) => type === "hunter")).toBe(false)
  })
})
