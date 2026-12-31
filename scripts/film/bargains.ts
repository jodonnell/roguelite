import type { FindName } from "@/src/sim/finds"
import { giveFind } from "@/src/sim/finds/bag"
import type { FoeName } from "@/src/sim/foes"
import { CELL } from "@/src/sim/grid"
import type { HeroName } from "@/src/sim/heroes"
import type { Input } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import { createFoe } from "@/src/sim/stepFoes"
import { gameWith } from "../sheets/hands"
import { runInRoom } from "../sheets/runs"
import type { Scene } from "./scenes"

/* The finds that are a bargain, for `npm run film bargain`. */

type Beat = readonly [steps: number, ...keys: (keyof Input)[]]

type Fight = Readonly<{
  find: FindName
  hero: HeroName
  gold?: number
  /** The part of its health that the hero has. */
  health?: number
  /** So many cells away, with so much health. */
  foes: readonly (readonly [kind: FoeName, away: number, health: number])[]
  beats: readonly Beat[]
}>

const fight = ({
  find,
  hero,
  gold = 0,
  health = 1,
  foes,
  beats,
}: Fight): Scene => {
  const run = runInRoom("bookStairs", hero, 3)
  run.heir = { ...run.heir, quirk: "storyteller" }
  const [x, y] = [30.5 * CELL, 34 * CELL]
  Object.assign(run.hero, { x, wasX: x, y, wasY: y, facing: 1 })
  run.hero.isGrounded = true
  run.hero.health = run.stats.health * health
  run.gold = gold
  const room = run.rooms[run.at]
  Object.assign(room, { props: [], pieces: [] })
  room.foes = foes.map(([kind, away, most], i) => {
    const foe = createFoe(kind, 50 + i, x + away * CELL, y)
    foe.health = most
    return foe
  })
  room.lostFoes = foes.length
  giveFind(run, find)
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

const swings = (count: number, apart = 34): Beat[] =>
  Array.from({ length: count }, (): Beat[] => [
    [2, "attack"],
    [apart - 2],
  ]).flat()

export const bargainScenes: Record<string, () => Scene> = {
  "bargain-thumb": () =>
    fight({
      find: "shopkeepersThumb",
      hero: "bellguard",
      gold: 380,
      foes: [
        ["sloshpot", 2.2, 70],
        ["candleback", 5, 60],
      ],
      beats: [[14], ...swings(3), [16, "right"], ...swings(3), [30]],
    }),
  "bargain-savings": () =>
    fight({
      find: "unclesSavings",
      hero: "foxglove",
      gold: 640,
      foes: [
        ["sloshpot", 4.4, 60],
        ["candleback", 6.6, 90],
      ],
      beats: [
        [40, "right"],
        ...swings(2, 60),
        // It waits to be hit, and fetches what it can.
        [110],
        [30, "left"],
        [40, "right"],
      ],
    }),
  "bargain-bottle": () =>
    fight({
      find: "leakyBottle",
      hero: "grandmother",
      health: 0.7,
      foes: [
        ["sloshpot", 2.2, 400],
        ["candleback", 13, 90],
      ],
      beats: [
        [14],
        ...swings(3),
        [26, "left"],
        [120],
        [20, "right"],
        ...swings(2),
      ],
    }),
  "bargain-parcel": () =>
    fight({
      find: "tickingParcel",
      hero: "magpie",
      foes: [
        ["sloshpot", 4, 30],
        ["sloshpot", 6, 30],
        ["candleback", -5, 30],
        ["candleback", 8, 30],
      ],
      beats: [[30], [20, "right"], [120], [16, "jump"], [70]],
    }),
}
