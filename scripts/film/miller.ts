import type { FindName } from "@/src/sim/finds"
import { giveFind } from "@/src/sim/finds/bag"
import type { FoeName } from "@/src/sim/foes"
import { CELL } from "@/src/sim/grid"
import type { Input } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { enterRoom } from "@/src/sim/doors"
import { statsOf } from "@/src/sim/heirs"
import { partOfLord, parts } from "@/src/sim/parts"
import { seedRandom } from "@/src/sim/random"
import type { RoomName } from "@/src/sim/rooms"
import { startRun } from "@/src/sim/run"
import { createBot, LEVELS } from "../../test/bot/bot"
import { outfitFor } from "../../test/bot/measure"
import { enterBoss } from "../../test/sim/play"
import { gameWith } from "../sheets/hands"
import { runInRoom } from "../sheets/runs"
import type { Scene } from "./stage"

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

type Lord = Readonly<{
  lord: RoomName
  spent: number
  seed?: number
  skips?: number
}>

/** A bot plays him against a lord, and he gets up again, so that all of it is seen. */
const against = ({ lord, spent, seed = 1000, skips = 240 }: Lord): Scene => {
  const heir = { name: "Oda", hero: "miller", quirk: "storyteller" } as const
  const levels = outfitFor(spent, seed)
  const of = partOfLord(lord)
  const part = of < 0 ? parts.length - 1 : of
  const run = startRun({
    color: 0,
    random: seed,
    heir,
    levels,
    stats: statsOf(heir, levels, { worn: {} }),
    part,
    last: part,
    lord: of < 0 ? undefined : lord,
  })
  const { boss, rooms } = run.castle
  if (of < 0) enterBoss(run, lord)
  else enterRoom(run, boss, rooms[boss].exits[0].door)
  const bot = createBot(run, LEVELS.decent, { random: seedRandom(seed + 7) })
  return {
    game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
    step() {
      stepRun(run, bot.input())
      if (!run.ending) run.hero.health = run.stats.health
    },
    skips,
    steps: 900,
  }
}

const LORDS: Readonly<Record<string, Lord>> = {
  crab: { lord: "bellChamber", spent: 2000 },
  pair: { lord: "organLoft", spent: 3500 },
  hen: { lord: "dryingLoft", spent: 2000 },
  drawer: { lord: "topDrawer", spent: 5000 },
  weight: { lord: "weighHouse", spent: 7000 },
  groom: { lord: "longRoofs", spent: 7000 },
  clerk: { lord: "recordHall", spent: 10_000 },
  nobody: { lord: "underTheBed", spent: 12_000 },
}

export const millerScenes: Record<string, () => Scene> = {
  ...Object.fromEntries(
    Object.entries(LORDS).map(([name, lord]) => [
      `own-miller-${name}`,
      () => against(lord),
    ]),
  ),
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
  // He rolls up to a great one and brings the stone down, then jumps and comes down with it,
  // and then gets one over his head.
  "miller-rolls-in": () =>
    fight(
      [
        ["omnibus", 11],
        ["candleback", 15],
      ],
      [],
      [
        [8],
        [23, "dash", "right"],
        [2, "attack", "right"],
        [44],
        [30, "attack"],
        [14, "attack", "jump"],
        [4, "attack", "down"],
        [40, "down"],
        [30, "attack", "up"],
        [40, "up"],
      ],
    ),
  // He holds it up, jumps, and the floor shakes as he comes down with it.
  "miller-comes-down": () =>
    fight(
      [["candleback", 4.5]],
      [],
      [
        [4],
        [30, "attack"],
        [16, "attack", "jump"],
        [3, "down"],
        [36],
        [34, "attack", "up"],
        [26],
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
