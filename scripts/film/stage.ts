import type { Buttons } from "@/src/session/buttons"
import type { Game } from "@/src/session/game"
import type { FoeName } from "@/src/sim/foes"
import { CELL } from "@/src/sim/grid"
import type { HeroName } from "@/src/sim/heroes"
import type { Input } from "@/src/sim/input"
import type { RoomName } from "@/src/sim/rooms"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { gameWith } from "../sheets/hands"
import { runInRoom } from "../sheets/runs"

/*
 * What most films begin with: a run as a game, a hero on its feet, and keys by turns.
 */

/** So many steps with these keys held down. */
export type Beat = readonly [steps: number, ...keys: (keyof Input)[]]

/** A game that shows this run, and goes on only as the film steps it. */
export const gameOf = (run: Run): Game =>
  gameWith({ name: "run", run, isPaused: false, bought: [] })

/** Puts the hero down there at once, on its feet, and looking to the right. */
export const standAt = ({ hero }: Run, x: number, y: number) => {
  Object.assign(hero, { x, wasX: x, y, wasY: y, facing: 1 })
  hero.isGrounded = true
}

/** What is held down in each step. */
export const pressesOf = (beats: readonly Beat[]): Partial<Input>[] =>
  beats.flatMap(([steps, ...keys]) =>
    Array.from({ length: steps }, () =>
      Object.fromEntries(keys.map((key) => [key, true])),
    ),
  )

/** Something that happens in the game, from a little before to a little after. */
export type Scene = Readonly<{
  game: Game
  step: (buttons: Buttons, at: number) => void
  steps: number
  /** So many steps go by before the film begins. */
  skips?: number
  /** For so many ms its page is painted before the film begins. */
  paints?: number
  /** It shows the first steps of a ringer, that begin in the dark. */
  isFirst?: boolean
  /** Danger is told by its shape too. */
  hasThorns?: boolean
  /** Called as it begins. */
  before?: () => void
}>

export type Press = (at: number, run: Run) => Partial<Input>

export type Take = Readonly<{
  room?: RoomName
  /** The part of the castle that it is seen in, if not the first that has it. */
  part?: number
  hero?: HeroName
  /** The hero stands in this column, on this row. */
  column?: number
  floor?: number
  stage?: (run: Run) => void
  press?: Press
  steps?: number
  skips?: number
  before?: (run: Run) => void
  /** What is done to it after a step. */
  after?: (at: number, run: Run) => void
  /** It is told that the hero has just come in. */
  isEntry?: boolean
}>

/** Where there is much room on a flat floor. */
const HALL = { room: "bookStairs", floor: 34, column: 36 } as const

export const OF_BOSS = { floor: 15 } as const

export const inRoom = ({
  room = HALL.room,
  part,
  hero = "bellguard",
  column = HALL.column,
  floor = HALL.floor,
  stage,
  press = () => ({}),
  steps = 100,
  skips = 0,
  before,
  after,
  isEntry = false,
}: Take): Scene => {
  const run = runInRoom(room, hero, 3, part)
  run.ringer = { ...run.ringer, quirk: "goodNapper" }
  const x = (column + 0.5) * CELL
  const y = floor * CELL
  Object.assign(run.hero, { x, wasX: x, y, wasY: y, facing: 1 })
  run.hero.isGrounded = true
  stage?.(run)
  const { foes: here } = run.rooms[run.at]
  run.rooms[run.at].lostFoes = here.length
  let isIn = false
  return {
    game: gameOf(run),
    step(buttons, at) {
      stepRun(run, { ...buttons, ...press(at, run) })
      after?.(at, run)
      if (isEntry && !isIn) {
        isIn = true
        run.events.push({ type: "room", x, y })
      }
    },
    steps,
    skips,
    before: () => before?.(run),
  }
}

/** It stands so near to the hero that the next blow fells it. */
export const put = (
  run: Run,
  kind: FoeName,
  { away = 2, health = 1, up = 0 } = {},
) => {
  const room = run.rooms[run.at]
  const y = run.hero.y - up * CELL
  const x = run.hero.x + away * CELL
  const foe = createFoe(kind, 50 + room.foes.length, x, y)
  // It looks away, as some have a shield.
  Object.assign(foe, { health, stunSteps: 30, wasY: y, facing: 1 })
  room.foes.push(foe)
  return foe
}

export const alone = (run: Run) => {
  run.rooms[run.at].foes = []
  run.rooms[run.at].props = []
  run.rooms[run.at].pieces = []
}

export const strikeAt =
  (when: number): Press =>
  (at) => ({ attack: at >= when && at < when + 3 })
