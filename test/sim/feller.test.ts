import { describe, expect, it } from "vitest"
import { createCandles } from "@/src/sim/candles/candles"
import { crown } from "@/src/sim/champions/crown"
import { giveFind } from "@/src/sim/finds/bag"
import type { FoeName } from "@/src/sim/foes"
import { BAR } from "@/src/sim/furniture/mouseTrap"
import { dropPresent } from "@/src/sim/quirks/birthday"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { pieceOf, roomWith, strikeAt } from "./furniture/roomWith"
import { hurtFoe } from "@/src/sim/hurt"
import { CELL } from "@/src/sim/grid"
import { middleOf } from "@/src/sim/traps/trap"
import { addFoe, litRun } from "./candles/lit"
import { runWith } from "./quirks/odd"
import { PLANS } from "./traps/plans"
import { hallWith, putHero } from "./traps/stage"
import { atBoss, play, playUntil, runIn } from "./play"

const HALL = `
################
#..............#
#..............#
#..............#
#..............#
#.....@........#
################
`

const hasFallen = ({ ending }: Run) => ending === "fallen"

/** A hero that the next blow fells, with a foe of this kind so far from it. */
const against = (kind: FoeName, away: number, isChampion = false) => {
  const run = runIn(HALL, { stats: { goldDropped: 0 } })
  const { hero, rooms, at } = run
  const foe = createFoe(kind, 900, hero.x + away, hero.y)
  rooms[at].foes = [isChampion ? crown(foe) : foe]
  hero.health = 1
  return run
}

describe("a run that is lost knows what felled the hero", () => {
  it("is nothing while the hero stands", () => {
    const run = against("candleback", 0)
    expect(run.felledBy).toBe(null)
    playUntil(run, hasFallen)
    expect(run.felledBy).not.toBe(null)
  })

  it("is a foe that touched it", () => {
    for (const isChampion of [false, true]) {
      const run = against("candleback", 0, isChampion)
      playUntil(run, hasFallen)
      const by = { type: "foe", kind: "candleback", isChampion }
      expect(run.felledBy).toEqual(by)
    }
  })

  it("is whoever threw what hit it", () => {
    const run = against("sloshpot", 400)
    // The thrower stays where it is, and is gone when its blot comes down.
    playUntil(run, ({ shots }) => shots.length > 0)
    run.rooms[run.at].foes = []
    const [shot] = run.shots
    Object.assign(shot, { x: run.hero.x, y: run.hero.y, vx: 0, vy: 0 })
    playUntil(run, hasFallen)
    const by = { type: "foe", kind: "sloshpot", isChampion: false }
    expect(run.felledBy).toEqual(by)
  })

  it("is whoever spat the wax that burns on the floor", () => {
    const run = against("puddlewick", 300, true)
    run.hero.safeSteps = Infinity
    const lies = ({ look }: Run["shots"][number]) => look === "puddle"
    playUntil(run, ({ shots }) => shots.some(lies))
    run.rooms[run.at].foes = []
    run.shots = run.shots.filter(lies)
    run.hero.x = run.shots[0].x
    run.hero.safeSteps = 0
    playUntil(run, hasFallen)
    const by = { type: "foe", kind: "puddlewick", isChampion: true }
    expect(run.felledBy).toEqual(by)
  })

  it("is the spikes", () => {
    const run = runIn(HALL.replace("@..", "@^^"))
    run.hero.health = 1
    playUntil(run, hasFallen, { right: true })
    expect(run.felledBy).toEqual({ type: "spikes" })
  })

  it("is what stood in the room", () => {
    const run = roomWith("mouseTrap", { 16: "1" }, 18)
    const { x, y } = pieceOf(run)
    run.hero.health = 1
    strikeAt(run)
    playUntil(run, () => {
      Object.assign(run.hero, { x: x + BAR / 2, y, vx: 0 })
      return hasFallen(run)
    })
    expect(run.felledBy).toEqual({ type: "piece", kind: "mouseTrap" })
  })

  it("is what was pulled down on its own head", () => {
    const run = roomWith("flatIron", { 16: "1" }, 18)
    const { x } = pieceOf(run)
    Object.assign(run.hero, { x, y: 17 * CELL, isGrounded: true, health: 1 })
    strikeAt(run)
    playUntil(run, hasFallen)
    expect(run.felledBy).toEqual({ type: "piece", kind: "flatIron" })
  })

  it("is a trap of the castle", () => {
    const { run, trap } = hallWith(PLANS.toaster)
    putHero(run, middleOf(trap.box))
    run.hero.health = 1
    playUntil(run, hasFallen)
    expect(run.felledBy).toEqual({ type: "trap", kind: "toaster" })
  })

  it("is what a candle has brought into the castle", () => {
    const run = litRun("backtalker")
    addFoe(run, "candleback", -850).stunSteps = Infinity
    run.hero.health = 1
    play(run, { attack: true }, 1)
    playUntil(run, hasFallen)
    expect(run.felledBy).toEqual({ type: "candle", kind: "backtalker" })
  })

  it("is the last word of a lord, though that is a candle from the ceiling", () => {
    const run = atBoss("bellChamber")
    run.candles = createCandles(["lastWord"], run.castle)
    const [lord] = run.rooms[run.at].foes
    run.hero.safeSteps = Infinity
    playUntil(run, () => lord.mood === "windup")
    lord.safeSteps = 0
    hurtFoe(run, lord, 1e5, 1)
    playUntil(run, ({ shots }) => shots.some(({ look }) => look === "candle"))
    run.rooms[run.at].foes = []
    run.shots = run.shots.filter(({ look }) => look === "candle").slice(0, 1)
    Object.assign(run.hero, { health: 1, safeSteps: 0 })
    playUntil(run, () => {
      run.hero.x = run.shots[0]?.x ?? run.hero.x
      return hasFallen(run)
    })
    expect(run.felledBy).toEqual({ type: "candle", kind: "lastWord" })
  })

  it("is the stone that a giant's own steps shook loose", () => {
    // No stone comes loose without a foe in the room.
    const run = runWith("giantSteps")
    const { hero, rooms, at } = run
    rooms[at].foes = [createFoe("candleback", 900, hero.x + 400, hero.y)]
    hero.health = 1
    play(run, {}, 5)
    play(run, { jump: true }, 1)
    playUntil(run, () => (run.odd.stones ?? []).length > 0)
    rooms[at].foes = []
    playUntil(run, hasFallen)
    expect(run.felledBy).toEqual({ type: "quirk", kind: "giantSteps" })
  })

  it("is the present that went bang", () => {
    const run = runWith("birthday")
    run.rooms[run.at].foes = []
    run.hero.health = 1
    play(run, {}, 1)
    dropPresent(run, run.hero.x, run.hero.y, 0, "bang")
    playUntil(run, hasFallen)
    expect(run.felledBy).toEqual({ type: "quirk", kind: "birthday" })
  })

  it("is the parcel that nobody sent", () => {
    const run = against("candleback", 400)
    giveFind(run, "tickingParcel")
    Object.assign(run.hero, { health: 2, safeSteps: 0 })
    Object.assign(run.stats, { health: 2, harm: 9 })
    run.finds.saved.tickingParcel = 2
    playUntil(run, hasFallen, {}, 20)
    expect(run.felledBy).toEqual({ type: "find", kind: "tickingParcel" })
  })

  it("knows whether it was thrown, or only touched, or an attack", () => {
    const touched = against("candleback", 0)
    playUntil(touched, hasFallen)
    expect(touched.felledWith).toBe("touch")

    const struck = against("candleback", 0)
    struck.hero.safeSteps = Infinity
    playUntil(struck, ({ rooms, at }) => rooms[at].foes[0].mood === "strike")
    struck.hero.safeSteps = 0
    Object.assign(struck.rooms[struck.at].foes[0], {
      x: struck.hero.x,
      y: struck.hero.y,
    })
    playUntil(struck, hasFallen)
    expect(struck.felledWith).toBe("attack")

    const met = against("sloshpot", 400)
    playUntil(met, ({ shots }) => shots.length > 0)
    const [shot] = met.shots
    Object.assign(shot, { x: met.hero.x, y: met.hero.y, vx: 0, vy: 0 })
    playUntil(met, hasFallen)
    expect(met.felledWith).toBe(shot.look)
  })
})
