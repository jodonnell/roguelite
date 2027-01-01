import { NO_INPUT } from "@/src/sim/input"
import { setState } from "@/src/sim/furniture/piece"
import { vespergilt } from "@/src/sim/foes/vespergilt"
import { CELL } from "@/src/sim/grid"
import type { RoomName } from "@/src/sim/rooms"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { chased, huntOf } from "../../test/sim/hunter/hunts"
import { type Beat, gameOf, inRoom, pressesOf, type Scene } from "./stage"

/*
 * What was left over from the wishes: what looks solid and isn't, the sand of the egg
 * timer, the hunter as it leaves, and the camera in falls and round corners.
 */

const emptied = (run: Run) => {
  run.rooms[run.at].foes = []
}

/** Nobody is in this room, and one only looks at it. */
const look = (room: RoomName, column: number, floor: number) =>
  inRoom({ room, column, floor, stage: emptied, steps: 30 })

const go = (
  room: RoomName,
  [column, floor]: readonly [number, number],
  beats: readonly Beat[],
) => {
  const keys = pressesOf(beats)
  return inRoom({
    room,
    column,
    floor,
    stage: emptied,
    press: (at) => keys[at] ?? {},
    steps: keys.length,
    skips: 40,
  })
}

/** The cork is out, and a hero stands on what comes up, or on what goes down. */
const sandRuns = (column: number, floor: number) =>
  inRoom({
    room: "eggTimer",
    column,
    floor,
    stage: emptied,
    after(at, run) {
      const sand = run.rooms[run.at].pieces.find(({ kind }) => kind === "sand")
      if (at === 30 && sand) setState(sand, "runs")
    },
    steps: 520,
  })

/** The hunter is there with the hero, and then something makes it go. */
const leaves = (why: (run: Run) => void, left = 1) => {
  const run = chased({ seed: 3 })
  run.gold = 300
  const wait = () => huntOf(run).room !== run.at
  return {
    game: gameOf(run),
    step(_: unknown, at: number) {
      if (at < 30)
        for (let i = 0; i < 900 && wait(); i += 1) stepRun(run, NO_INPUT)
      run.hero.safeSteps = 1e6
      if (at === 30) why(run)
      stepRun(run, NO_INPUT)
    },
    steps: 220,
    skips: 20,
    before() {
      const { foe } = huntOf(run)
      const way = run.hero.x > 16 * CELL ? -1 : 1
      const x = run.hero.x + way * 420
      Object.assign(foe, { x, wasX: x, y: run.hero.y - 120 })
      foe.health = vespergilt.health * left
      huntOf(run).fresh = foe.health
    },
  } satisfies Scene
}

export const looseEnds: Readonly<Record<string, () => Scene>> = {
  "loose-whale": () => look("atticBeams", 14, 13),
  "loose-books": () => look("bookStairs", 10, 21),
  "loose-thread": () => look("ribbonShelves", 13, 11),
  "loose-letters": () => look("quietPlease", 14, 16),
  /** Somebody stands on the paper, in the first opening. */
  "loose-letters-fall": () =>
    inRoom({
      room: "quietPlease",
      column: 21,
      floor: 16,
      stage: emptied,
      steps: 200,
    }),
  "loose-sand-below": () => sandRuns(8, 16),
  "loose-sand-above": () => sandRuns(13, 4),
  "loose-hunter-hurt": () =>
    leaves((run) => {
      huntOf(run).foe.health *= 0.5
    }),
  "loose-hunter-lost": () =>
    leaves((run) => {
      huntOf(run).lost = 1e5
    }),
  /** Somebody walks in on it, soon after it was driven off. */
  "loose-hunter-met": () =>
    leaves((run) => {
      const hunter = huntOf(run)
      Object.assign(hunter, { mood: "prowls", appetite: 0, gaveUp: "hurt" })
      // It is met anew.
      run.rooms[run.at].foes = []
    }, 0.5),
  "loose-falls": () =>
    go(
      "bookStairs",
      [20, 4],
      [
        [20],
        [90, "right"],
        [30],
        [60, "left"],
        [14, "left", "jump"],
        [40, "left"],
        [14, "jump", "right"],
        [60, "right"],
      ],
    ),
  "loose-corner": () =>
    go("bookStairs", [28, 34], [[110, "right"], [20], [200, "left"], [40]]),
  "loose-drops": () =>
    go(
      "bookStairs",
      [14, 9],
      [
        [20],
        [3, "down", "jump"],
        [45],
        [3, "down", "jump"],
        [45],
        [3, "down", "jump"],
        [45],
        [3, "down", "jump"],
        [70],
      ],
    ),
}
