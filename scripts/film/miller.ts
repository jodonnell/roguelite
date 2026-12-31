import type { FindName } from "@/src/sim/finds"
import { giveFind } from "@/src/sim/finds/bag"
import type { FoeName } from "@/src/sim/foes"
import { CELL } from "@/src/sim/grid"
import type { Input } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { gameWith } from "../sheets/hands"
import { runInRoom } from "../sheets/runs"
import type { Scene } from "./scenes"

/* The miller and his flour, for `npm run film miller`. */

type Beat = readonly [steps: number, ...keys: (keyof Input)[]]

/** He does all of this among these foes, which are so many cells away from him. */
const fight = (
  foes: readonly (readonly [kind: FoeName, away: number])[],
  finds: readonly FindName[],
  beats: readonly Beat[],
): Scene => {
  const run: Run = runInRoom("bookStairs", "miller", 3)
  run.heir = { ...run.heir, quirk: "storyteller" }
  const [x, y] = [30.5 * CELL, 34 * CELL]
  Object.assign(run.hero, { x, wasX: x, y, wasY: y, facing: 1 })
  run.hero.isGrounded = true
  const room = run.rooms[run.at]
  Object.assign(room, { props: [], pieces: [] })
  room.foes = foes.map(([kind, away], i) =>
    createFoe(kind, 50 + i, x + away * CELL, y),
  )
  room.lostFoes = foes.length
  for (const find of finds) giveFind(run, find)
  const presses = beats.flatMap(([steps, ...keys]) =>
    Array.from({ length: steps }, () =>
      Object.fromEntries(keys.map((key) => [key, true])),
    ),
  )
  return {
    game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
    step: (buttons, at) => stepRun(run, { ...buttons, ...presses[at] }),
    steps: presses.length,
  }
}

const MOB = [
  ["candleback", 6],
  ["sloshpot", 8],
  ["candleback", 10],
] as const

export const millerScenes: Record<string, () => Scene> = {
  // He shoves the flour under a foe, lights it, rides the boom, and shakes the floor.
  "miller-flour": () =>
    fight(
      [
        ["sloshpot", 7],
        ["candleback", 9],
        ["candleback", 13],
      ],
      [],
      [
        [20],
        [2, "spell"],
        [16],
        [2, "attack"],
        [26],
        [2, "spell"],
        [14],
        [14, "attack"],
        [18, "right"],
        [70, "attack", "right"],
        [60],
      ],
    ),
  "miller-pepper": () =>
    fight(MOB, ["wrongMill"], [[24], [2, "spell"], [16], [2, "spell"], [90]]),
  // The first carries it back among the others, and only then does it go up.
  // The first carries it on among the others, and only then does it go up.
  "miller-dough": () =>
    fight(
      [
        ["candleback", 5.5],
        ["candleback", 7],
      ],
      ["clingingDough"],
      [[10], [2, "spell"], [30], [16, "attack"], [70]],
    ),
  "miller-sails": () =>
    fight(
      [
        ["sloshpot", 5],
        ["candleback", 8],
      ],
      ["runawaySails"],
      [
        [24],
        [90, "spell"],
        [50, "spell", "right"],
        [40, "spell", "up"],
        [2, "spell", "attack", "down"],
        [30, "spell"],
        [70],
      ],
    ),
  "miller-sneeze": () => ({ ...fight([], [], [[90]]), skips: 356 }),
  "miller-plain": () =>
    fight(
      MOB,
      [],
      [
        [20],
        [2, "spell"],
        [30],
        [2, "attack"],
        [30],
        [2, "attack"],
        [30],
        [12, "attack"],
        [20],
        [60, "attack"],
        [60],
        [2, "spell", "down"],
        [16],
        [55, "attack"],
        [90],
      ],
    ),
}
