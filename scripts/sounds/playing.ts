import { type Air, airOf } from "@/src/sound/areas/air"
import { type Cue, createListener, mergeCues } from "@/src/sound/cues"
import { type Score, scoreOf } from "@/src/sound/music/score"
import { onward } from "@/src/sim/descent"
import { enterRoom } from "@/src/sim/doors"
import { statsOf } from "@/src/sim/heirs"
import type { HeroName } from "@/src/sim/heroes"
import { NO_INPUT } from "@/src/sim/input"
import { createLegacy } from "@/src/sim/legacy"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { seedRandom } from "@/src/sim/random"
import type { RoomName } from "@/src/sim/rooms"
import { startRun, stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { createBot, LEVELS } from "@/test/bot/bot"
import { outfitFor } from "@/test/bot/measure"

/*
 * A bot plays the game itself, and all is written down that the sound is told of it. So
 * one can listen to a real fight, and to a real walk.
 */

type Game = Readonly<{
  /** Which part of the castle, from 0. */
  part: number
  /** Whose hall is at the end of it, if that isn't left to chance. */
  lord?: RoomName
  /** It begins as the lord of that part is met, or where the part begins. */
  at: "lord" | "start"
  hero: HeroName
  seed: number
  /** How much gold the family has spent before. */
  spent: number
  /** It gets up again after each hit. */
  isTough?: true
  /** It ends after so many seconds, or so long after the lord or the hero fell. */
  seconds: number
  /** Or after so many seconds in all. */
  until?: number
}>

/** What the sound is told in one step. */
export type Told = Readonly<{
  score: Score | null
  air: Air | null
  cues: readonly Cue[]
}>

const fight = {
  at: "lord",
  hero: "bellguard",
  spent: 5000,
  seconds: 16,
} as const
const walk = {
  at: "start",
  hero: "bellguard",
  spent: 5000,
  isTough: true,
  seconds: 120,
} as const

/** Who wins may change with the rules: `npm run sounds played` tells how each ended. */
const GAMES: Readonly<Record<string, Game>> = {
  "fight-pendulum-won": { ...fight, part: 2, seed: 2, spent: 8000 },
  "fight-undertow-won": { ...fight, part: 1, seed: 1 },
  "fight-pendulum-fallen": { ...fight, part: 3, seed: 4, spent: 1500 },
  "fight-open-tollcrab": {
    ...fight,
    part: 0,
    lord: "bellChamber",
    seed: 3,
    spent: 0,
    isTough: true,
    until: 20,
  },
  "walk-quiet-floor": { ...walk, part: 1, seed: 1 },
  "walk-under-the-roof": { ...walk, part: 2, seed: 2 },
  "walk-over-the-roofs": { ...walk, part: 3, seed: 3 },
  "walk-where-it-is-written": { ...walk, part: 4, seed: 4 },
}

const LONGEST = 4 * 60 * STEPS_PER_SECOND

const hasLord = ({ rooms, at }: Run) =>
  rooms[at].foes.some(({ kind }) => kindOf(kind).isBoss)

const beginGame = ({ part, lord, at, hero, seed, spent }: Game) => {
  const heir = { name: "Bot", hero, quirk: "storyteller" } as const
  const levels = outfitFor(spent, seed)
  const stats = statsOf(heir, levels, { worn: {} })
  const last = 4
  const run = startRun({
    color: 0,
    random: seed,
    heir,
    levels,
    stats,
    part,
    last,
    lord,
  })
  const { boss, rooms } = run.castle
  if (at === "lord") enterRoom(run, boss, rooms[boss].exits[0].door)
  // As in a film, which begins once it is no longer dark.
  run.step = STEPS_PER_SECOND
  const keeper = { random: seedRandom(seed + 7) }
  const bot = createBot(run, LEVELS.decent, keeper)
  return { run, bot, keeper }
}

/** The same game for a film of it, to go with what is heard. */
export const beginNamed = (name: string) => {
  const { run, bot } = beginGame(GAMES[name])
  const step = () => {
    stepRun(run, run.ending ? NO_INPUT : bot.input())
    if (GAMES[name].isTough) run.hero.health = run.stats.health
  }
  return { run, step }
}

const playGame = (game: Game) => {
  const { at, seed, isTough, seconds, until = Infinity } = game
  const longest = Math.min(LONGEST, until * STEPS_PER_SECOND)
  const begun = beginGame(game)
  const { keeper } = begun
  let { run, bot } = begun
  const legacy = createLegacy(seed)
  const screenOf = (of: Run) =>
    ({ name: "run", run: of, isPaused: false, bought: [] }) as const
  const gameOf = (of: Run) => ({ screen: screenOf(of), legacy })
  const listen = createListener(gameOf(run) as never)
  const told: Told[] = []
  let over = at === "lord" ? -1 : 0
  while (told.length < longest) {
    stepRun(run, run.ending ? NO_INPUT : bot.input())
    if (isTough) run.hero.health = run.stats.health
    const screen = screenOf(run)
    const cues = mergeCues(listen(gameOf(run) as never))
    told.push({ score: scoreOf(screen), air: airOf(screen), cues })
    if (over < 0 && (run.ending || !hasLord(run))) over = told.length
    if (over >= 0 && told.length >= over + seconds * STEPS_PER_SECOND) break
    const next = onward(run)
    if (next === run) continue
    run = next
    bot = createBot(run, LEVELS.decent, keeper)
  }
  return { told, over: over / STEPS_PER_SECOND, ending: run.ending }
}

export const gameNames = () => Object.keys(GAMES)
export const playNamed = (name: string) => playGame(GAMES[name])
