import { enterRoom } from "@/src/sim/doors"
import { CELL } from "@/src/sim/grid"
import { type HeroName } from "@/src/sim/heroes"
import { statsOf } from "@/src/sim/heirs"
import { sillOf } from "@/src/sim/lordDoors"
import { partOfLord } from "@/src/sim/parts"
import { seedRandom } from "@/src/sim/random"
import { isOpen } from "@/src/sim/foes/insomniarch"
import { type Input, NO_INPUT } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"
import { startRun, stepRun } from "@/src/sim/run"
import { createBot, LEVELS } from "../../test/bot/bot"
import { outfitFor } from "../../test/bot/measure"
import { createOneThing } from "../../test/bot/oneThing"
import { gameWith } from "../sheets/hands"
import type { Scene } from "./scenes"

/** What a family has spent when it gets there. */
const SPENT = 3500

/** A bot fights him in his bedroom. It gets up again, so that all of it is seen. */
const night = (
  hero: HeroName,
  { skips = 0, left = Infinity, steps = 900, seed = 1000 },
) => {
  const heir = { name: "Bot", hero, quirk: "storyteller" } as const
  const levels = outfitFor(SPENT, seed)
  const part = partOfLord("wakingRoom")
  const stats = statsOf(heir, levels, { worn: {} })
  const run = startRun({
    color: 0,
    random: seed,
    heir,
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

/** A hand that has understood him: it strikes his sheep back, and him once he sleeps. */
const herds = (run: Run): Partial<Input> => {
  const { hero, rooms, at, step, shots } = run
  const him = rooms[at].foes.find(({ vigil }) => vigil)
  if (!him) return {}
  const way = him.x < hero.x ? "left" : "right"
  const away = him.x < hero.x ? "right" : "left"
  const far = Math.abs(him.x - hero.x)
  if (isOpen(him) || him.mood === "rest")
    return far < 150
      ? { attack: step % 24 < 3, [way]: step % 24 < 2 }
      : { [way]: true }
  const sheep = shots.find((one) => one.look === "sheep" && !one.isFriendly)
  if (sheep) {
    const near = Math.abs(sheep.x - hero.x) < run.stats.reach + 50
    return { [way]: step % 12 < 2, attack: near && step % 8 === 0 }
  }
  if (him.attack === "topple") return { [way]: true }
  if (him.attack === "crook") return { jump: him.mood === "strike" }
  const isUnder = Math.abs(him.aimX - hero.x) < 170
  return him.attack === "snuff" && isUnder ? { [away]: true } : {}
}

const hush = (hero: HeroName, { health = 1, steps = 900, seed = 1000 }) => {
  const { run, game } = night(hero, { seed })
  run.rooms[run.at].foes[0].health *= health
  const step = () => {
    stepRun(run, { ...NO_INPUT, ...herds(run) })
    if (!run.ending) run.hero.health = run.stats.health
  }
  return { game, steps, step }
}

/** A hand that only hops about on him, which he has an answer to. */
const hops = (hero: HeroName): Scene => {
  const { run, game } = night(hero, {})
  const hands = createOneThing(run, "bounces")
  const step = () => {
    stepRun(run, hands.input())
    if (!run.ending) run.hero.health = run.stats.health
  }
  return { game, steps: 600, step }
}

const PARTS = ["snuff", "crook", "sheep", "clocks", "topple"]
/** All that he does, one after the other, with a hero who only looks on. */
const recital = (hero: HeroName, { cracks = 0, away = 2 } = {}): Scene => {
  const { run, game } = night(hero, { skips: 0 })
  const him = run.rooms[run.at].foes[0]
  const program = [...PARTS]
  const x = (run.rooms[run.at].grid[0].length / 2 + away) * CELL
  const step = () => {
    Object.assign(run.hero, { health: run.stats.health, safeSteps: 99, vx: 0 })
    run.hero.x = x
    // Whatever he would do next, he does what is on the program.
    const isNew = him.mood === "windup" && him.moodSteps === 0
    const [next] = program
    if (
      him.mood === "idle" &&
      him.attack !== "wake" &&
      him.moodSteps > 20 &&
      next
    ) {
      him.cracks = cracks
      him.aimX = run.hero.x
      Object.assign(him, { mood: "windup", attack: next, moodSteps: 0 })
      if (!isNew) program.shift()
    }
    stepRun(run, NO_INPUT)
  }
  return { game, steps: 1500, step }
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
  "insomniarch-hush": () => hush("bellguard", { steps: 1400 }),
  "insomniarch-flock": () => hush("bellguard", { health: 0.7, steps: 700 }),
  "insomniarch-topple": () => hush("bellguard", { health: 0.37, steps: 700 }),
  "insomniarch-hops": () => hops("bellguard"),
  "insomniarch-door": atHisDoor,
  "insomniarch-recital": () => recital("foxglove"),
  "insomniarch-miller": () => night("miller", { seed: 1003 }),
}
