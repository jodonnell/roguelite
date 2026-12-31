import { enterRoom } from "@/src/sim/doors"
import type { Foe } from "@/src/sim/foes/foe"
import type { HeroName } from "@/src/sim/heroes"
import { statsOf } from "@/src/sim/heirs"
import type { IdeaName } from "@/src/sim/ideas"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { parts } from "@/src/sim/parts"
import { seedRandom } from "@/src/sim/random"
import type { RoomName } from "@/src/sim/rooms"
import { startRun, stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { HANDS } from "../tester/hands"
import { createBot, type Level, LEVELS, type LevelName } from "./bot"
import { outfitFor, playLegacy } from "./measure"

/*
 * Has a bot fight one lord, and tells what a designer wants to know of that fight: how
 * long it was, how much of it one could do something in, and what staying away wins.
 */

/** How it fights: as well as it can, only from afar, or without looking. */
export type Way = LevelName | "far" | "mashing"

export type Judged = Readonly<{
  boss: RoomName
  hero: HeroName
  seed: number
  spent: number
  way: Way
  idea?: IdeaName | null
}>

/** Nobody fights on for longer than this. */
const LONGEST = 4 * 60 * STEPS_PER_SECOND
/** Whoever stays away stays as far as this, where bees still hear their keeper. */
const FAR_OFF = 300
/** So much of all their health is a loss that is felt. */
const FELT = 0.02
/** A blow that does less than this part of itself is none to wait for. */
const COUNTS = 0.4

const LEVEL_OF: Readonly<Record<Exclude<Way, "mashing">, Level>> = {
  ...LEVELS,
  far: { ...LEVELS.decent, keepsOff: FAR_OFF },
}

/** What part of a blow at its side gets through to it now, as one stands there. */
const openness = (foe: Foe, run: Run): number => {
  const { guards, yields, softness } = kindOf(foe.kind)
  if (foe.safeSteps > 0) return 0
  if (guards?.(foe, run, foe.x < run.hero.x ? -1 : 1)) return 0
  return (yields?.(foe, "swing") ?? 1) * (softness?.(foe) ?? 1)
}

const lordsIn = (run: Run) =>
  run.rooms[run.castle.boss].foes.filter(({ kind }) => kindOf(kind).isBoss)
const healthOf = (run: Run) =>
  lordsIn(run).reduce((sum, { health }) => sum + Math.max(0, health), 0)

export const judgeFight = (job: Judged) => {
  const { boss, hero, seed, spent, way, idea = null } = job
  const heir = { name: "Bot", hero, quirk: "storyteller" } as const
  const levels = outfitFor(spent, seed)
  const part = parts.findIndex((one) => one.boss === boss)
  const stats = statsOf(heir, levels, { worn: {} })
  const run = startRun({
    color: 0,
    random: seed,
    heir,
    levels,
    stats,
    part,
    last: part,
  })
  const [{ door }] = run.castle.rooms[run.castle.boss].exits
  enterRoom(run, run.castle.boss, door)
  run.idea = idea
  const keeper = { random: seedRandom(seed + 7) }
  const mash = HANDS.mashing(keeper)
  const bot = way === "mashing" ? null : createBot(run, LEVEL_OF[way], keeper)

  const whole = healthOf(run)
  let began = -1
  let open = 0
  let shut = 0
  let longestShut = 0
  let mark = whole
  let markedAt = 0
  let longestDry = 0
  let hits = 0
  while (!run.ending && run.step < LONGEST) {
    stepRun(run, bot ? bot.input() : mash(run))
    hits += run.events.filter(({ type }) => type === "heroHurt").length
    const lords = lordsIn(run)
    if (began < 0 && !lords.some(({ mood }) => mood === "windup")) continue
    if (began < 0) {
      began = run.step
      markedAt = run.step
    }
    if (run.freeze > 0) continue
    const isOpen = lords.some((foe) => openness(foe, run) >= COUNTS)
    open += isOpen ? 1 : 0
    shut = isOpen ? 0 : shut + 1
    longestShut = Math.max(longestShut, shut)
    const health = healthOf(run)
    // One that takes heart is no wait.
    if (health > mark) mark = health
    longestDry = Math.max(longestDry, run.step - markedAt)
    if (mark - health < FELT * whole) continue
    mark = health
    markedAt = run.step
  }
  const steps = run.step - Math.max(0, began)
  return {
    isWon: run.ending === "won",
    seconds: steps / STEPS_PER_SECOND,
    hits,
    left: healthOf(run) / whole,
    open: open / Math.max(1, steps),
    /** The longest time in which no blow would have counted, and in which none did. */
    longestShut: longestShut / STEPS_PER_SECOND,
    longestDry: longestDry / STEPS_PER_SECOND,
  }
}

const MOST_HEIRS = 12

/** How much gold a family has brought home when it first stands before each lord. */
export const spentAtLords = (seed: number) => {
  const first: number[] = []
  let gold = 0
  for (const { legs, gold: brought } of playLegacy(
    seed,
    "decent",
    MOST_HEIRS,
  )) {
    for (const { part, isAtBoss } of legs) if (isAtBoss) first[part] ??= gold
    gold += brought
  }
  return Array.from(parts, (_, at) => first[at] ?? null)
}
