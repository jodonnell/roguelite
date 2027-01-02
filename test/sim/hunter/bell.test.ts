import { describe, expect, it } from "vitest"
import { atHand } from "@/src/sim/atHand"
import { enterRoom } from "@/src/sim/doors"
import type { GameEvent } from "@/src/sim/events"
import { vespergilt } from "@/src/sim/foes/vespergilt"
import { NO_HOARD, takeFrom } from "@/src/sim/hunter/hoard"
import { isHere } from "@/src/sim/hunter/hunter"
import { hurtFoe } from "@/src/sim/hurt"
import { waysHomeOf } from "@/src/sim/homeward"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { parts } from "@/src/sim/parts"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { newRun, play, playUntil, pressUp } from "../play"
import { emptyCastle, huntOf } from "./hunts"

const HELD = takeFrom(NO_HOARD, { hero: "miller", name: "Ada", gold: 200 })
const MINUTE = 60 * STEPS_PER_SECOND

const bellsIn = (run: Run) =>
  run.rooms.flatMap(({ pieces }, room) =>
    pieces.flatMap((piece) =>
      piece.kind === "purseBell" ? [{ room, piece }] : [],
    ),
  )

const CASTLES = Array.from({ length: 16 }, (_, i) => {
  const run = emptyCastle({ seed: i + 1, hoard: HELD })
  return { seed: i + 1, bell: bellsIn(run).at(0), from: huntOf(run).room }
})
/** In these there is one, and it doesn't hang where the hunter is to begin with. */
const SEEDS = CASTLES.filter(({ bell, from }) => bell && bell.room !== from)
  .map(({ seed }) => seed)
  .slice(0, 8)
const [FIRST, SECOND] = SEEDS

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
  const events = pressUp(run)
  return [...events, ...play(run, {}, 1)]
}
const told = (events: readonly GameEvent[]) =>
  events.flatMap((event) =>
    event.type === "furniture" && event.piece === "purseBell"
      ? [event.what]
      : [],
  )

describe("the bell of the hunter", () => {
  it("has a place in nearly every castle", () => {
    const have = CASTLES.filter(({ bell }) => bell)
    expect(have.length).toBeGreaterThan(CASTLES.length * 0.75)
    expect(SEEDS).toHaveLength(8)
  })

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

  it("only clinks from a blow", () => {
    const { run, hunter } = beforeBell(FIRST)
    const events = play(run, { attack: true }, 20)
    expect(told(events)).toEqual(["clinks"])
    expect(hunter.mood).toBe("prowls")
  })

  it("can't be rung while anybody fights there, and can once all are gone", () => {
    const { run, hunter } = beforeBell(FIRST)
    const room = run.rooms[run.at]
    room.foes = [createFoe("biter", 99, run.hero.x - 400, run.hero.y)]
    expect(atHand(run).bell).toBeUndefined()
    expect(told(ring(run))).toEqual([])
    play(run, {}, 30)
    expect(hunter.mood).toBe("prowls")
    room.foes = []
    expect(atHand(run).bell).toBeDefined()
    expect(told(ring(run))).toEqual(["rings"])
  })

  it("is rung from nearby, by whoever stands on the same floor", () => {
    const { run } = beforeBell(FIRST)
    run.hero.x -= 200
    expect(atHand(run).bell).toBeUndefined()
  })

  it("never hangs in a room with a way home", () => {
    let count = 0
    for (const part of parts.keys()) {
      for (const seed of SEEDS) {
        const run = newRun({ part, seed, hoard: HELD, isHunted: true })
        const home = waysHomeOf(run).map(({ room }) => room)
        for (const { room } of bellsIn(run)) {
          count += 1
          expect(home).not.toContain(room)
        }
      }
    }
    expect(count).toBeGreaterThan((parts.length * SEEDS.length) / 2)
  })

  it("doesn't let anybody wait, nor has it there before it is heard", () => {
    for (const seed of SEEDS) {
      const { run } = beforeBell(seed)
      ring(run)
      const began = run.step
      playUntil(run, isHere, {}, 7 * STEPS_PER_SECOND)
      expect(run.step - began).toBeGreaterThan(STEPS_PER_SECOND)
    }
  })

  it("has it stay to the end, however much it loses", () => {
    const { run, hunter } = beforeBell(SECOND)
    ring(run)
    const { foe } = hunter
    playUntil(run, () => foe.attack === "stands", {}, MINUTE)
    hurtFoe(run, foe, vespergilt.health * 0.7, 1)
    play(run, {}, STEPS_PER_SECOND)
    expect(hunter.mood).toBe("hunts")
  })

  it("can be rung again if that was shaken off, but not while it comes", () => {
    const { run, hunter } = beforeBell(FIRST)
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
    const { run, hunter } = beforeBell(FIRST)
    hunter.isBeaten = true
    const events = ring(run)
    expect(events.some(({ type }) => type === "hunter")).toBe(false)
  })
})
