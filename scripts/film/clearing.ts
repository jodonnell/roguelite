import type { HeroName } from "@/src/sim/heroes"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { CELL } from "@/src/sim/grid"
import type { RoomName } from "@/src/sim/rooms"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { gameWith } from "../sheets/hands"
import { runInRoom } from "../sheets/runs"
import type { Scene } from "./scenes"

/* A room is cleared, for `npm run film cleared`: in time, a little late, and far too late. */

type Take = Readonly<{
  room: RoomName
  hero: HeroName
  seed: number
  /** So many times the fair time have gone by more than it has fought. */
  late?: number
  /** So many steps are seen before the last blow, and after it. */
  before?: number
  after?: number
}>

const LONGEST = 60 * 60
const NEAR = 110
const HIGH = 130

/** Goes for the nearest foe and strikes: that is enough for a film. */
const inputFor = (run: Run): Input => {
  const { hero, step } = run
  const { foes } = run.rooms[run.at]
  const far = ({ x, y }: { x: number; y: number }) =>
    Math.abs(x - hero.x) + 2 * Math.abs(y - hero.y)
  const [nearest] = [...foes].sort((a, b) => far(a) - far(b))
  if (!nearest) return NO_INPUT
  const way = nearest.x - hero.x
  const isNear = Math.abs(way) < NEAR
  const isTurned = Math.sign(way) === hero.facing
  return {
    ...NO_INPUT,
    left: way < 0 && (!isNear || !isTurned),
    right: way > 0 && (!isNear || !isTurned),
    jump: hero.y - nearest.y > HIGH && step % 40 < 22,
    attack: isNear && step % 16 < 4,
  }
}

const fight = ({ room, hero, seed, late = 0 }: Take) => {
  const run = runInRoom(room, hero, seed)
  run.gold = 214
  run.hasMap = true
  let isLate = false
  return {
    run,
    step() {
      const here = run.rooms[run.at]
      // It fights until it is done, and doesn't run out by a door.
      const wide = here.grid[0].length * CELL
      run.hero.x = Math.max(CELL, Math.min(wide - CELL, run.hero.x))
      run.hero.health = run.stats.health
      stepRun(run, inputFor(run))
      const { clearing } = here
      if (!clearing || clearing.began === null || isLate) return
      const by = Math.round(late * clearing.fair)
      here.clearing = { ...clearing, began: clearing.began - by }
      isLate = true
    },
  }
}

const cleared = (take: Take): Scene => {
  const { before = 150, after = 130 } = take
  const first = fight(take)
  let count = 0
  while (!first.run.rooms[first.run.at].clearing?.isDone && count < LONGEST) {
    first.step()
    count += 1
  }
  const { run, step } = fight(take)
  return {
    game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
    step,
    skips: Math.max(0, count - before),
    steps: Math.min(count, before) + after,
  }
}

export const clearedFilms: Readonly<Record<string, () => Scene>> = {
  "cleared-quick": () =>
    cleared({ room: "quietPlease", hero: "bellguard", seed: 4 }),
  "cleared-late": () =>
    cleared({ room: "quietPlease", hero: "bellguard", seed: 4, late: 1 }),
  "cleared-slow": () =>
    cleared({ room: "wickWalk", hero: "warhorse", seed: 4, late: 9 }),
}
