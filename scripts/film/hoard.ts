import { enterRoom } from "@/src/sim/doors"
import { stepRun } from "@/src/sim/run"
import type { HeroName } from "@/src/sim/heroes"
import { CELL } from "@/src/sim/grid"
import { type Keepsake, NO_HOARD, setHoard } from "@/src/sim/hunter/hoard"
import { hunterOf } from "@/src/sim/hunter/hunter"
import { createLegacy } from "@/src/sim/legacy"
import type { Run } from "@/src/sim/state"
import { chased, emptyCastle } from "../../test/sim/hunter/hunts"
import { gameWith } from "../sheets/hands"
import type { Scene } from "./scenes"

/*
 * The hunter with the gold and the things of a family, in each of its moments.
 */

/** How large it is out of its wings. */
const CLOAK = { width: 154, height: 266 }

const HEIRS: readonly (readonly [HeroName, string, number])[] = [
  ["grandmother", "Odalys", 212],
  ["miller", "Bertram", 95],
  ["magpie", "Wrenna", 304],
  ["angler", "Osric", 180],
  ["beekeeper", "Hilde", 260],
  ["bellguard", "Clement", 289],
]
const LATER: readonly (readonly [HeroName, string, number])[] = [
  ["warhorse", "Dobbin", 212],
  ["foxglove", "Digna", 95],
  ["doorward", "Anselm", 304],
]
const familyOf = (count: number, from = HEIRS): Keepsake[] =>
  from.slice(-count).map(([hero, name, gold]) => ({ hero, name, gold }))

const sumOf = (kept: readonly Keepsake[]) =>
  kept.reduce((sum, { gold }) => sum + gold, 0)

type Take = Readonly<{
  kept: readonly Keepsake[]
  /** It stands still there, so that one can look at it. */
  isCalm?: boolean
  /** What it does from the first step on. */
  attack?: string
  /** So far from the hero. */
  away?: number
  /** So far from the door by which the hero came. */
  inward?: number
  before?: (run: Run) => void
  press?: (at: number, run: Run) => Record<string, boolean>
  steps?: number
}>

const theirs = ({
  kept,
  isCalm = false,
  attack,
  away = 330,
  inward = 0,
  before,
  press = () => ({}),
  steps = 200,
}: Take): Scene => {
  const run = chased({ seed: 5 })
  run.gold = 412
  run.hasMap = true
  const hunter = hunterOf(run)
  if (!hunter) throw new Error("Nobody hunts here")
  setHoard(run, {
    ...run.hoard,
    gold: sumOf(kept),
    taken: sumOf(kept),
    cunning: Math.min(6, kept.length),
    felled: kept.length,
    kept,
  })
  const { foe } = hunter
  return {
    game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
    steps,
    skips: 20,
    step(buttons, at) {
      for (let i = 0; i < 900 && hunter.room !== run.at; i += 1) {
        stepRun(run, buttons)
      }
      if (isCalm) {
        Object.assign(foe, { mood: "idle", attack: "stands", moodSteps: -99 })
        Object.assign(foe, CLOAK)
      }
      stepRun(run, { ...buttons, ...press(at, run) })
    },
    before() {
      const wide = run.rooms[run.at].grid[0].length * CELL
      const way = run.hero.x > wide / 2 ? -1 : 1
      // In from the door, where there is room.
      run.hero.x += way * inward
      const [x, y] = [run.hero.x + way * away, run.hero.y - 40]
      Object.assign(foe, { x, y, wasX: x, wasY: y, facing: -way })
      Object.assign(run.hero, { safeSteps: 0, facing: way })
      const begins = {
        attack,
        solo: attack,
        mood: "windup",
        moodSteps: 0,
        ...CLOAK,
      }
      if (attack) Object.assign(foe, begins)
      before?.(run)
    },
  }
}

const tough = (run: Run) => {
  Object.assign(run.stats, { health: 900, weight: 1e6 })
  run.hero.health = 900
}

export const hoardFilms = {
  "hoard-none": () => theirs({ kept: [], isCalm: true, steps: 40 }),
  "hoard-one": () => theirs({ kept: familyOf(1), isCalm: true, steps: 40 }),
  "hoard-three": () =>
    theirs({ kept: familyOf(3, LATER), isCalm: true, steps: 40 }),
  "hoard-six": () => theirs({ kept: familyOf(6), isCalm: true, steps: 40 }),
  "hoard-throws": () =>
    theirs({
      kept: familyOf(4),
      attack: "throw",
      away: 380,
      inward: 500,
      before: tough,
    }),
  /** Struck in time, it goes home. */
  "hoard-struck-back": () =>
    theirs({
      kept: familyOf(3, LATER),
      attack: "throw",
      away: 420,
      before: tough,
      press: (_, run) => ({
        attack: run.shots.some(
          ({ x, look }) =>
            look === "heirloom" && Math.abs(x - run.hero.x) < 170,
        ),
      }),
    }),
  "hoard-rains": () =>
    theirs({
      kept: familyOf(6),
      attack: "rain",
      inward: 500,
      before: tough,
      steps: 240,
    }),
  /** It rushes by, turns on its heel, and comes back. */
  "hoard-turns": () =>
    theirs({
      kept: familyOf(1),
      attack: "rush",
      inward: 500,
      before: tough,
      steps: 190,
      press: (_, { rooms, at }) => ({
        jump: rooms[at].foes.some(
          ({ attack, mood, moodSteps }) =>
            (attack === "rush" && (mood === "strike" || moodSteps > 41)) ||
            (attack === "turns" && (mood === "strike" || moodSteps > 28)),
        ),
      }),
    }),
  /** Its hands are before the gold. Whoever strikes them is bitten. */
  "hoard-baits": () =>
    theirs({
      kept: familyOf(3),
      attack: "baits",
      away: 130,
      inward: 500,
      before: tough,
      steps: 130,
      press: (at) => ({ attack: at > 14 && at < 18 }),
    }),
  "hoard-rolls": () =>
    theirs({ kept: familyOf(4), attack: "drop", before: tough, steps: 240 }),
  /** All of it, in one great burst. */
  "hoard-burst": () =>
    theirs({
      kept: familyOf(6),
      away: 90,
      inward: 330,
      steps: 300,
      before(run) {
        const hunter = hunterOf(run)
        if (!hunter) return
        hunter.foe.health = 1
        hunter.fresh = 1
      },
      press: (at) => ({ attack: at % 24 < 3 && at < 60 }),
    }),
  /** And this is how it gets it. */
  "hoard-takes": () =>
    theirs({
      kept: familyOf(2),
      attack: "rush",
      away: 200,
      inward: 360,
      steps: 260,
      before(run) {
        run.hero.health = 1
      },
    }),
  /** Somebody rings for it, and it asks who that was. */
  "hoard-bell": () => {
    const kept = familyOf(3, LATER)
    const gold = sumOf(kept)
    const hoard = { ...NO_HOARD, kept, gold, cunning: 3, felled: 3 }
    const run = emptyCastle({ seed: 3, hoard })
    const isBell = ({ kind }: { kind: string }) => kind === "purseBell"
    const room = run.rooms.findIndex(({ pieces }) => pieces.some(isBell))
    const bell = run.rooms[room]?.pieces.find(isBell)
    if (!bell) throw new Error("No bell hangs here")
    run.hasMap = true
    return {
      // Whoever has lost gold to it has met it.
      game: gameWith(
        { name: "run", run, isPaused: false, bought: [] },
        { ...createLegacy(1), hasMetHunter: true },
      ),
      steps: 330,
      skips: 20,
      step(buttons, at) {
        stepRun(run, { ...buttons, attack: at >= 40 && at < 43 })
      },
      before() {
        enterRoom(run, room, run.castle.rooms[room].exits[0].door)
        const [x, y] = [bell.x - 78, bell.y]
        Object.assign(run.hero, { x, y, wasX: x, wasY: y, facing: 1 })
      },
    }
  },
  /** As a bat, it has its newest hat on. */
  "hoard-bat": () =>
    theirs({
      kept: familyOf(6),
      inward: 300,
      steps: 60,
      attack: "flies",
      before(run) {
        const foe = hunterOf(run)?.foe
        if (foe) Object.assign(foe, { mood: "idle", moodSteps: 0 })
      },
    }),
} satisfies Record<string, () => Scene>
