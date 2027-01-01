import { enterRoom } from "@/src/sim/doors"
import { CELL } from "@/src/sim/grid"
import { type HeroName } from "@/src/sim/heroes"
import { statsOf } from "@/src/sim/ringers"
import { sillOf } from "@/src/sim/lordDoors"
import { partOfLord } from "@/src/sim/parts"
import { seedRandom } from "@/src/sim/random"
import { isListening, isOpen } from "@/src/sim/foes/insomniarch"
import { vigilOf } from "@/src/sim/foes/insomniarchEars"
import { type Input, NO_INPUT } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"
import { startRun, stepRun } from "@/src/sim/run"
import { createBot, LEVELS } from "../../test/bot/bot"
import { outfitFor } from "../../test/bot/measure"
import { gameWith } from "../sheets/hands"
import type { Scene } from "./scenes"

/** What a family has spent when it gets there. */
const SPENT = 3500

/** A bot fights him in his bedroom. It gets up again, so that all of it is seen. */
const night = (
  hero: HeroName,
  { skips = 0, left = Infinity, steps = 900, seed = 1000 },
) => {
  const ringer = { name: "Bot", hero, quirk: "storyteller" } as const
  const levels = outfitFor(SPENT, seed)
  const part = partOfLord("wakingRoom")
  const stats = statsOf(ringer, levels, { worn: {} })
  const run = startRun({
    color: 0,
    random: seed,
    ringer,
    levels,
    stats,
    part,
    last: part + 1,
    lord: "wakingRoom",
  })
  const { boss, rooms } = run.castle
  enterRoom(run, boss, rooms[boss].exits[0].door)
  const bot = createBot(run, LEVELS.decent, { random: seedRandom(seed + 7) })
  const step = () => {
    // Nobody runs off before he lies in bed.
    const isOver = run.rooms[boss].foes.length === 0
    stepRun(run, isOver ? NO_INPUT : bot.input())
    if (!run.ending) run.hero.health = run.stats.health
  }
  const { foes } = run.rooms[boss]
  const isPast = () => foes[0].cracks >= skips && foes[0].health <= left
  for (let i = 0; skips > 0 && !isPast() && i < 9000; i += 1) step()
  const game = gameWith({ name: "run", run, isPaused: false, bought: [] })
  return { run, game, steps, step }
}

/** A hand that has understood him: it holds still, waits for his ear, and then strikes. */
const quiet = (run: Run): Partial<Input> => {
  const { hero, rooms, at, step } = run
  const him = rooms[at].foes.find(({ vigil }) => vigil)
  if (!him) return {}
  const { at: listened } = vigilOf(him)
  const way = him.x < hero.x ? "left" : "right"
  const away = him.x < hero.x ? "right" : "left"
  const isNear = Math.abs(him.x - hero.x) < 130
  if (isOpen(him))
    return isNear
      ? { attack: step % 24 < 3, [way]: step % 24 < 2 }
      : { [way]: true }
  if (isListening(him)) return { attack: listened > 34 && listened < 38 }
  const isUnder = Math.abs(him.aimX - hero.x) < 170
  const isAimed = him.mood === "windup" && him.attack !== "sheep"
  if (isAimed && isUnder) return { [away]: true }
  return {}
}

const hush = (hero: HeroName, { health = 1, steps = 900, seed = 1000 }) => {
  const { run, game } = night(hero, { seed })
  run.rooms[run.at].foes[0].health *= health
  const step = () => {
    stepRun(run, { ...NO_INPUT, ...quiet(run) })
    if (!run.ending) run.hero.health = run.stats.health
  }
  return { game, steps, step }
}

/** The hero stands before his door, and then goes in. */
const atHisDoor = (): Scene => {
  const { run, game } = night("foxglove", {})
  const door = run.lordDoors.find(({ to }) => to === run.castle.boss)
  if (!door) throw new Error("He has no door")
  run.at = door.room
  Object.assign(run.rooms[run.at], { foes: [], siege: null, isVisited: true })
  const x = sillOf(door) + (door.side === "left" ? 1 : -1) * 3 * CELL
  const y = door.box.bottom
  Object.assign(run.hero, { x, wasX: x, y, wasY: y, isGrounded: true })
  run.hero.facing = door.side === "left" ? -1 : 1
  return {
    game,
    steps: 260,
    step(buttons, at) {
      stepRun(run, {
        ...buttons,
        [door.side]: at > 120 && at < 150,
        up: at === 170,
      })
    },
  }
}

/** The Insomniarch, from when he hears somebody until he sleeps. */
export const insomniarchFilms: Readonly<Record<string, () => Scene>> = {
  "insomniarch-meets": () => night("foxglove", {}),
  "insomniarch-sheep": () => night("bellguard", { skips: 1 }),
  "insomniarch-clocks": () => night("magpie", { skips: 2, steps: 1200 }),
  "insomniarch-ends": () =>
    night("foxglove", { skips: 2, left: 30, steps: 560 }),
  "insomniarch-hush": () => hush("bellguard", {}),
  "insomniarch-flock": () => hush("bellguard", { health: 0.7, steps: 700 }),
  "insomniarch-door": atHisDoor,
  "insomniarch-miller": () => night("miller", { seed: 1003 }),
}
