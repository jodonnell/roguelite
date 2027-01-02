import { enterRoom } from "@/src/sim/doors"
import { statsOf } from "@/src/sim/heirs"
import { partOfLord, parts } from "@/src/sim/parts"
import { seedRandom } from "@/src/sim/random"
import type { RoomName } from "@/src/sim/rooms"
import { startRun, stepRun } from "@/src/sim/run"
import { createBot, LEVELS } from "../../test/bot/bot"
import { outfitFor } from "../../test/bot/measure"
import { enterBoss } from "../../test/sim/play"
import { alone, gameOf, inRoom, put, type Scene } from "./stage"

/*
 * The magpie against a lord, as a bot plays her, from some steps after she came in on:
 * for `npm run film magpie-`. She gets up again after each hit, as in `npm run judge`.
 */

type Fight = Readonly<{
  seed?: number
  spent: number
  skips?: number
  steps?: number
}>

const against =
  (
    lord: RoomName,
    { seed = 1000, spent, skips = 200, steps = 900 }: Fight,
  ): (() => Scene) =>
  () => {
    const heir = {
      name: "Wren",
      hero: "magpie",
      quirk: "storyteller",
    } as const
    const levels = outfitFor(spent, seed)
    const at = partOfLord(lord)
    const part = at < 0 ? parts.length - 1 : at
    const run = startRun({
      color: 0,
      random: seed,
      heir,
      levels,
      stats: statsOf(heir, levels, { worn: {} }),
      part,
      last: part,
      lord: at < 0 ? undefined : lord,
    })
    const { boss, rooms } = run.castle
    if (at < 0) enterBoss(run, lord)
    else enterRoom(run, boss, rooms[boss].exits[0].door)
    const keeper = { random: seedRandom(seed + 7) }
    const bot = createBot(run, LEVELS.decent, keeper)
    return {
      game: gameOf(run),
      step(buttons) {
        run.hero.health = run.stats.health
        stepRun(run, run.ending ? buttons : { ...buttons, ...bot.input() })
      },
      skips,
      steps,
    }
  }

/** A bot goes through an area with her, and has seen some of it already. */
const roams =
  (part: number, { seed = 1000, skips = 500, steps = 700 } = {}) =>
  (): Scene => {
    const heir = { name: "Wren", hero: "magpie", quirk: "storyteller" } as const
    const levels = outfitFor(2000 * part, seed)
    const stats = statsOf(heir, levels, { worn: {} })
    const last = part
    const run = startRun({
      color: 0,
      random: seed,
      heir,
      levels,
      stats,
      part,
      last,
    })
    const bot = createBot(run, LEVELS.player, { random: seedRandom(seed + 7) })
    return {
      game: gameOf(run),
      step(buttons) {
        run.hero.health = run.stats.health
        stepRun(run, run.ending ? buttons : { ...buttons, ...bot.input() })
      },
      skips,
      steps,
    }
  }

/** Her stabs, a dash through a blow, and what she took out of it thrown back. */
const snatching = () => {
  let at = { x: 0, y: 0 }
  return inRoom({
    hero: "magpie",
    stage(run) {
      alone(run)
      const foe = put(run, "candleback", { away: 6, health: 900 })
      at = { x: foe.x, y: foe.y }
    },
    press(step, run) {
      const [foe] = run.rooms[run.at].foes
      if (foe) {
        // It winds up until she has taken that from it.
        const { knack } = run.hero
        const isTaken = knack?.of === "magpie" && foe.id in knack.robbed
        const mood = step > 14 && !isTaken ? "windup" : "rest"
        Object.assign(foe, { ...at, mood, moodSteps: 0, vx: 0, vy: 0 })
        foe.facing = -1
      }
      return {
        right: step < 20,
        dash: step === 30,
        spell: step === 78,
        left: step > 100 && step < 120,
        attack: step > 112,
      }
    },
    steps: 170,
  })
}

/** Her stabs each way, on the floor and off it, at a foe that stays where it is. */
const stabbing = () =>
  inRoom({
    hero: "magpie",
    stage(run) {
      alone(run)
      const foe = put(run, "candleback", { away: 2, health: 900 })
      foe.mood = "rest"
    },
    press(step, run) {
      const [foe] = run.rooms[run.at].foes
      const { hero } = run
      if (foe) Object.assign(foe, { mood: "rest", moodSteps: 0, vx: 0, vy: 0 })
      const high = { x: hero.x, y: hero.y - 190 }
      if (foe && step === 46) Object.assign(foe, high)
      if (foe && step > 46 && step < 90) Object.assign(foe, { y: high.y })
      if (foe && step === 90)
        Object.assign(foe, { x: hero.x + 90, y: hero.y - 120 })
      return {
        attack: step > 10 && step % 14 < 3,
        up: step > 46 && step < 90,
        jump: step > 92 && step < 112,
        right: step > 118 && step < 130,
        down: step > 130,
      }
    },
    steps: 190,
  })

export const magpieFilms: Readonly<Record<string, () => Scene>> = {
  "magpie-snatch": snatching,
  "magpie-stabs": stabbing,
  ...Object.fromEntries(
    [0, 1, 2, 3, 4].map((part) => [`magpie-roams-${part + 1}`, roams(part)]),
  ),
  "magpie-crab": against("bellChamber", { spent: 2000 }),
  "magpie-duet": against("organLoft", { spent: 3500 }),
  "magpie-goose": against("dryingLoft", { spent: 5000 }),
  "magpie-nobody": against("underTheBed", { spent: 12_000 }),
}
