import type { FoeName } from "@/src/sim/foes"
import { CELL } from "@/src/sim/grid"
import type { RoomName } from "@/src/sim/rooms"
import { stepRun } from "@/src/sim/run"
import { createFoe } from "@/src/sim/stepFoes"
import { gameWith } from "../sheets/hands"
import { runInRoom } from "../sheets/runs"
import type { Scene } from "./scenes"

/* Danger told by its shape, for `npm run film thorns`. */

type Place = Readonly<{ room: RoomName; column: number; floor: number }>

/** The hero only stands there, and nothing fells it. */
const watch = (
  { room, column, floor }: Place,
  foes: readonly (readonly [kind: FoeName, away: number, up?: number])[] | null,
  steps = 200,
): Scene => {
  const run = runInRoom(room, "bellguard", 3)
  run.heir = { ...run.heir, quirk: "goodNapper" }
  const [x, y] = [(column + 0.5) * CELL, floor * CELL]
  Object.assign(run.hero, { x, wasX: x, y, wasY: y, facing: 1 })
  run.hero.isGrounded = true
  const here = run.rooms[run.at]
  if (foes) {
    here.foes = foes.map(([kind, away, up = 0], i) =>
      createFoe(kind, 50 + i, x + away * CELL, y - up * CELL),
    )
  }
  here.lostFoes = here.foes.length
  return {
    game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
    step(buttons) {
      run.hero.health = run.stats.health
      stepRun(run, buttons)
    },
    steps,
    hasThorns: true,
  }
}

const HALL = { room: "bookStairs", column: 32, floor: 34 } as const

const fight = () =>
  watch(HALL, [
    ["sloshpot", 7],
    ["candleback", -5],
    ["biter", 4, 4],
    ["puddlewick", -8],
  ])

export const thornScenes: Record<string, () => Scene> = {
  "thorns-fight": fight,
  /** The same without them, to lay the two side by side. */
  "thorns-none": () => ({ ...fight(), hasThorns: false }),
  "thorns-toast": () =>
    watch({ room: "lateBreakfast", column: 12, floor: 16 }, []),
  "thorns-clock": () =>
    watch({ room: "quarterPast", column: 24, floor: 34 }, []),
  "thorns-crab": () =>
    watch({ room: "bellChamber", column: 13, floor: 15 }, null, 420),
}
