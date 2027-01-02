import type { Input } from "@/src/sim/input"
import type { FoeName } from "@/src/sim/foes"
import type { HeroName } from "@/src/sim/heroes"
import { CELL } from "@/src/sim/grid"
import type { RoomName } from "@/src/sim/rooms"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { gameWith } from "../sheets/hands"
import { runInRoom } from "../sheets/runs"
import type { Scene } from "./stage"

const PART = 3
/** A kind, and the cell where it stands or hangs. */
type Guest = readonly [FoeName, number, number]

type Stage = Readonly<{
  room: RoomName
  hero?: HeroName
  /** The cell of its feet. */
  at: readonly [number, number]
  /** Instead of those that are at home there. */
  foes?: readonly Guest[]
  press?: (at: number, run: Run) => Partial<Input>
  steps?: number
  skips?: number
}>

const onRoofs =
  ({
    room,
    hero = "bellguard",
    at: [column, row],
    foes,
    press,
    steps = 240,
    skips,
  }: Stage) =>
  (): Scene => {
    const run = runInRoom(room, hero, 3, PART)
    const here = run.rooms[run.at]
    if (foes) {
      here.foes = foes.map(([kind, x, y], i) => ({
        ...createFoe(kind, 50 + i, (x + 0.5) * CELL, (y + 1) * CELL),
        moodSteps: 70,
      }))
    }
    const x = (column + 0.5) * CELL
    const y = (row + 1) * CELL
    Object.assign(run.hero, { x, y, wasX: x, wasY: y, facing: 1 })
    return {
      game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
      step: (buttons, at) => stepRun(run, { ...buttons, ...press?.(at, run) }),
      steps,
      ...(skips !== undefined && { skips }),
    }
  }

/** What is new over the roofs: one falls off them, and the wind helps. */
export const heightsFilms = {
  "heights-look-vane": onRoofs({ room: "vaneRoof", at: [22, 12], steps: 90 }),
  "heights-vane": onRoofs({
    room: "vaneRoof",
    at: [30, 11],
    foes: [
      ["omnibus", 39, 12],
      ["sloshpot", 41, 12],
      ["biter", 38, 9],
    ],
    press: (at) => ({ attack: at >= 40 && at < 43, left: at > 70 && at < 130 }),
  }),
  "heights-seeds": onRoofs({
    room: "vaneRoof",
    at: [28, 11],
    foes: [
      ["sockdolager", 36, 9],
      ["dandelord", 39, 7],
    ],
    press: (at) => ({ jump: at > 110 && at < 124 }),
    steps: 320,
  }),
  "heights-seeds-back": onRoofs({
    room: "vaneRoof",
    at: [29, 11],
    foes: [
      ["sockdolager", 34, 10],
      ["dandelord", 37, 8],
      ["omnibus", 39, 12],
    ],
    press: (at) => ({ right: at > 62 && at < 84, attack: at >= 84 && at < 87 }),
    steps: 200,
  }),
  "heights-head": onRoofs({
    room: "vaneRoof",
    at: [27, 12],
    foes: [
      ["rodomontade", 34, 11],
      ["dingle", 37, 7],
    ],
    press: (at) => ({ left: at > 96 && at < 116 }),
    steps: 220,
  }),
  // All six foes of the roofs: three at a time, as each needs room.
  "heights-cast-a": onRoofs({
    room: "vaneRoof",
    at: [31, 11],
    foes: [
      ["buttress", 36, 11],
      ["sockdolager", 27, 6],
      ["dandelord", 39, 6],
    ],
    press: (at) => ({ left: at > 60 && at < 84 }),
    steps: 220,
  }),
  "heights-cast-b": onRoofs({
    room: "vaneRoof",
    at: [31, 11],
    foes: [
      ["rodomontade", 36, 11],
      ["dingle", 28, 6],
      ["dingle", 29, 5],
      ["dingle", 30, 6],
      ["dingle", 31, 5],
    ],
    press: (at) => ({ left: at > 120 && at < 136 }),
    steps: 220,
  }),
  "heights-cast-c": onRoofs({
    room: "vaneRoof",
    at: [19, 9],
    foes: [["moonbob", 16, 7]],
    steps: 260,
  }),
  "heights-fall": onRoofs({
    room: "vaneRoof",
    at: [13, 13],
    press: (at) => ({ right: at > 20 && at < 46 }),
    steps: 150,
  }),
  "heights-look-chimneys": onRoofs({
    room: "chimneyRow",
    at: [28, 15],
    steps: 20,
  }),
  // One cough runs along four roofs, and throws foes off two of them.
  "heights-cough": onRoofs({
    room: "chimneyRow",
    at: [32, 14],
    foes: [
      ["omnibus", 42, 12],
      ["sloshpot", 40, 12],
      ["biter", 48, 10],
    ],
    press: (at) => ({ attack: at >= 20 && at < 23 }),
    steps: 260,
  }),
  // Struck at the left, and by the next pot in time
  "heights-nest": onRoofs({
    room: "chimneyRow",
    at: [32, 14],
    foes: [],
    press: (at, { hero }) => {
      const isUp = hero.y < 9 * CELL
      const goal = (isUp ? 43 : 41.5) * CELL
      return {
        right: at > 26 && hero.x < goal - 12,
        left: at > 26 && hero.x > goal + 12,
        jump:
          at > 26 &&
          ((hero.x > 33.3 * CELL && hero.x < 37 * CELL) ||
            (hero.x > 39.6 * CELL && hero.y > 11 * CELL)),
        attack: (at >= 20 && at < 23) || (isUp && hero.y < 4.4 * CELL),
      }
    },
    steps: 300,
  }),
  "heights-ferry": onRoofs({
    room: "dryDock",
    at: [16, 11],
    foes: [
      ["sloshpot", 30, 13],
      ["biter", 33, 8],
      ["buttress", 52, 11],
    ],
    press: (at, { hero }) => ({
      right: at > 10 && hero.x < 22.5 * CELL,
      jump: at > 120 && at < 134,
      attack: at > 130 && at % 24 < 3,
    }),
    steps: 260,
  }),
  "heights-look-bells": onRoofs({ room: "bellRopes", at: [24, 11], steps: 20 }),
  "heights-look-stairs": onRoofs({
    room: "twoStairs",
    at: [21, 15],
    steps: 60,
  }),
}
