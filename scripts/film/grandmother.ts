import { createKnack } from "@/src/sim/knack"
import type { FindName } from "@/src/sim/finds"
import { giveFind } from "@/src/sim/finds/bag"
import type { FoeName } from "@/src/sim/foes"
import { CELL } from "@/src/sim/grid"
import type { Input } from "@/src/sim/input"
import type { RoomName } from "@/src/sim/rooms"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { gameWith } from "../sheets/hands"
import { runInRoom } from "../sheets/runs"
import type { Scene } from "./stage"
import { against } from "./warhorse"

/*
 * The grandmother with her yarn: played key by key among foes that are awake.
 */

type Keys = Partial<Input>
/** Keys that are held from this step on, for so many steps. */
type Beat = readonly [from: number, steps: number, keys: Keys]

const TAP = 3
const tap = (at: number, keys: Keys): Beat => [at, TAP, keys]

type Take = Readonly<{
  finds?: readonly FindName[]
  /** Which foes there are, and how many cells before her. */
  foes?: readonly (readonly [kind: FoeName, away: number, health?: number])[]
  /** They stand still, to be looked at. */
  isCalm?: boolean
  /** How much she has left, if not all. */
  health?: number
  beats?: readonly Beat[]
  steps?: number
  /** In which column she stands. */
  column?: number
}>

const begin = (room: RoomName, finds: readonly FindName[]) => {
  const run = runInRoom(room, "grandmother", 3)
  run.heir = { ...run.heir, quirk: "goodNapper" }
  run.hero.knack = createKnack("grandmother", run.stats)
  for (const find of finds) giveFind(run, find)
  return run
}
const gameOf = (run: Run) =>
  gameWith({ name: "run", run, isPaused: false, bought: [] })

const played = ({
  finds = [],
  foes = [],
  isCalm = true,
  health,
  beats = [],
  steps = 150,
  column = 30.5,
}: Take): Scene => {
  const run = begin("bookStairs", finds)
  const { hero } = run
  const [x, y] = [column * CELL, 34 * CELL]
  Object.assign(hero, { x, wasX: x, y, wasY: y, facing: 1, isGrounded: true })
  if (health) hero.health = health
  const room = run.rooms[run.at]
  Object.assign(room, { props: [], pieces: [] })
  room.foes = foes.map(([kind, away, health = 60], i) => {
    const foe = createFoe(kind, 50 + i, x + away * CELL, y)
    Object.assign(foe, { health, facing: -1 })
    if (isCalm) Object.assign(foe, { mood: "rest", moodSteps: -9999 })
    return foe
  })
  room.lostFoes = foes.length
  return {
    game: gameOf(run),
    steps,
    step(buttons, at) {
      const held = beats.filter(
        ([from, long]) => at >= from && at < from + long,
      )
      stepRun(
        run,
        Object.assign({ ...buttons }, ...held.map(([, , keys]) => keys)),
      )
    },
  }
}

const V = { spell: true }
const X = { attack: true }
const C = { dash: true }

export const grandmotherFilms: Readonly<Record<string, () => Scene>> = {
  "granny-tip": () =>
    played({
      foes: [["candleback", 2.9, 900]],
      beats: [tap(10, X)],
      steps: 50,
    }),
  "granny-falls": () =>
    played({
      foes: [["biter", 4]],
      isCalm: false,
      health: 1,
      steps: 260,
    }),
  "granny-two": () =>
    played({
      foes: [
        ["candleback", 3],
        ["sloshpot", 7],
      ],
      beats: [tap(10, X), tap(50, V), tap(95, V)],
    }),
  "granny-wire": () =>
    played({
      finds: ["cheeseWire"],
      foes: [
        ["puddlewick", 5, 60],
        ["sloshpot", 7.5, 60],
        ["biter", 10, 60],
      ],
      isCalm: false,
      beats: [tap(6, V), tap(70, X), tap(150, V)],
      steps: 190,
    }),
  "granny-thimble": () =>
    played({
      finds: ["knightsThimble"],
      foes: [
        ["candleback", 3],
        ["sloshpot", 7],
        ["biter", 9.5],
      ],
      beats: [tap(10, X), tap(50, V), tap(95, V)],
      steps: 160,
    }),
  "granny-ball": () =>
    played({
      finds: ["catsHelp"],
      foes: [
        ["candleback", 6],
        ["sloshpot", 8.5],
        ["biter", 10.5],
      ],
      beats: [tap(10, V), tap(45, V), tap(95, X)],
      steps: 190,
    }),
  "granny-both": () =>
    played({
      finds: ["catsHelp", "knightsThimble"],
      foes: [
        ["candleback", 3],
        ["sloshpot", 7],
        ["biter", 10],
      ],
      beats: [tap(10, X), tap(50, V), tap(95, V)],
      steps: 180,
    }),
  // Too near for her tip, twice.
  "granny-near": () =>
    played({
      foes: [["candleback", 1.1, 900]],
      beats: [tap(10, X), tap(48, X)],
      steps: 80,
    }),
  // It turns red, and she doesn't wait for the blow.
  "granny-red": () =>
    played({
      foes: [["candleback", 3, 400]],
      isCalm: false,
      health: 20,
      beats: [tap(28, C), tap(38, X)],
      steps: 90,
    }),
  "granny-above": () =>
    played({
      foes: [["candleback", 1.6, 900]],
      beats: [
        [6, 16, { jump: true }],
        [8, 16, { right: true }],
        [24, 4, { down: true, attack: true }],
      ],
      steps: 70,
    }),
  "granny-up": () =>
    played({
      beats: [[8, 4, { up: true, attack: true }]],
      steps: 40,
    }),
  // She steps out of a blow and answers it, and then steps back from nobody.
  "granny-answers": () =>
    played({
      foes: [["candleback", 2, 400]],
      isCalm: false,
      beats: [tap(32, C), tap(42, X), tap(150, C), tap(160, X)],
      steps: 210,
    }),
  "granny-swings": () =>
    played({
      column: 24,
      beats: [
        [0, 34, { up: true, right: true }],
        [14, 20, { jump: true }],
        [34, 62, { up: true, right: true, spell: true }],
        [96, 40, { right: true }],
      ],
      steps: 140,
    }),
  "granny-crab": against("grandmother", "bellChamber", 0),
  "granny-pair": against("grandmother", "organLoft", 1),
  "granny-fight": () =>
    played({
      foes: [
        ["candleback", 6, 40],
        ["biter", 9, 40],
        ["sloshpot", 12, 40],
      ],
      isCalm: false,
      beats: [
        tap(10, V),
        tap(45, V),
        tap(75, X),
        tap(110, C),
        tap(118, X),
        tap(150, V),
        tap(190, V),
        tap(225, X),
      ],
      steps: 270,
    }),
}
