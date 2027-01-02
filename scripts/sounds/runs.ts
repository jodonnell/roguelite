import { onward } from "@/src/sim/descent"
import { statsOf } from "@/src/sim/heirs"
import type { HeroName } from "@/src/sim/heroes"
import { NO_INPUT } from "@/src/sim/input"
import { createLegacy } from "@/src/sim/legacy"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { seedRandom } from "@/src/sim/random"
import { startRun, stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { createListener, mergeCues } from "@/src/sound/cues"
import { scoreOf } from "@/src/sound/music/score"
import { createBot, LEVELS } from "@/test/bot/bot"
import { outfitFor } from "@/test/bot/measure"
import { airOf } from "@/src/sound/areas/air"
import type { Told } from "./playing"

/*
 * Whole runs, from the first room until the hero falls or wins, which a bot plays: to hear
 * and to measure how the music goes from one thing to the next. See `ways.mjs`.
 */

type Long = Readonly<{
  hero: HeroName
  seed: number
  /** How much gold the family has spent before. */
  spent: number
  /** The part of the castle that it begins in, from 0. */
  part?: number
  /** It gets up again after each hit, and so comes through all of the castle. */
  isTough?: true
}>

const heroes = ["bellguard", "magpie", "miller", "foxglove"] as const
const RUNS: Readonly<Record<string, Long>> = Object.fromEntries([
  ...Array.from({ length: 8 }, (_, i) => [
    `run-${i + 1}`,
    { hero: heroes[i % 4], seed: 301 + i, spent: i < 4 ? 2500 : 7000 },
  ]),
  ...Array.from({ length: 4 }, (_, i) => [
    `tough-${i + 1}`,
    { hero: heroes[i], seed: 401 + i, spent: 5000, isTough: true },
  ]),
])

/** What happens that the music has to do with, and in which step. */
export type Mark = readonly [step: number, what: string]
export type Played = Readonly<{
  told: readonly Told[]
  marks: readonly Mark[]
  ending: Run["ending"]
}>

/** Whoever plays for longer has got stuck. */
const LONGEST = 30 * 60 * STEPS_PER_SECOND
/** So long the castle is still seen after the end, and the page after that. */
const AFTER = { fallen: 110, won: 320, home: 130 } as const
const PAGE_SECONDS = 25

const lordsIn = ({ rooms, at }: Run) =>
  rooms[at].foes.filter(({ kind }) => kindOf(kind).isBoss).length

/** So many seconds of a run, from a while before something happens in it. */
type Moment = Readonly<{
  run: string
  /** What happens, for the which time, and how long before that one begins to listen. */
  what: string
  nth: number
  before: number
  seconds: number
}>

const moment = (
  run: string,
  what: string,
  nth: number,
  before: number,
  seconds: number,
): Moment => ({ run, what, nth, before, seconds })

/** To be listened to, as `ways.mjs moments` lets them be heard. */
export const MOMENTS: Readonly<Record<string, Moment>> = {
  "1-last-room": moment("run-6", "room", 1, 8, 62),
  "2-into-a-fight": moment("run-8", "room", 1, 8, 45),
  "3-the-door-opens": moment("run-6", "door", 0, 12, 34),
  "4-a-lord-falls": moment("run-6", "felled", 0, 10, 36),
  "5-the-hunter": moment("run-5", "hunter hunts", 0, 8, 60),
}

/** The part of a run to be listened to, from its first second, and where to begin. */
export const cutOut = ({ told, marks }: Played, name: string) => {
  const { what, nth, before, seconds } = MOMENTS[name]
  const [step] = marks.filter(([, one]) => one === what)[nth]
  const from = Math.max(0, Math.round(step / STEPS_PER_SECOND - before))
  return { told: told.slice(0, (from + seconds) * STEPS_PER_SECOND), from }
}

export const runNames = () => Object.keys(RUNS)

export const playLong = (name: string): Played => {
  const { hero, seed, spent, isTough, part = 0 } = RUNS[name]
  const heir = { name: "Bot", hero, quirk: "storyteller" } as const
  const levels = outfitFor(spent, seed)
  const stats = statsOf(heir, levels, { worn: {} })
  let run = startRun({
    color: 0,
    random: seed,
    heir,
    levels,
    stats,
    part,
    last: 4,
    gone: 12,
  })
  const keeper = { random: seedRandom(seed + 7) }
  let bot = createBot(run, LEVELS.decent, keeper)
  const legacy = createLegacy(seed)
  const screenOf = () =>
    ({ name: "run", run, isPaused: false, bought: [] }) as const
  const listen = createListener({ screen: screenOf(), legacy } as never)
  const told: Told[] = []
  const marks: Mark[] = [[0, `part ${part}`]]
  const mark = (what: string) => marks.push([told.length, what])
  let was = { at: run.at, lords: 0, mood: "", ending: run.ending }
  while (told.length < LONGEST) {
    stepRun(run, run.ending ? NO_INPUT : bot.input())
    if (isTough) run.hero.health = run.stats.health
    const now = {
      at: run.at,
      lords: lordsIn(run),
      mood: run.hunter?.isBeaten ? "beaten" : (run.hunter?.mood ?? ""),
      ending: run.ending,
    }
    if (run.events.some(({ type }) => type === "lordDoor")) mark("door")
    if (now.at !== was.at) mark("room")
    if (now.lords > 0 && was.lords === 0) mark("lord")
    if (now.lords === 0 && was.lords > 0 && now.at === was.at) mark("felled")
    if (now.mood !== was.mood) mark(`hunter ${now.mood}`)
    if (now.ending && !was.ending) mark(now.ending)
    was = now
    const cues = mergeCues(listen({ screen: screenOf(), legacy } as never))
    const screen = screenOf()
    told.push({ score: scoreOf(screen), air: airOf(screen), cues })
    if (run.ending && run.endingSteps >= AFTER[run.ending]) break
    const next = onward(run)
    if (next === run) continue
    run = next
    bot = createBot(run, LEVELS.decent, keeper)
    was = { at: run.at, lords: 0, mood: run.hunter?.mood ?? "", ending: null }
    mark(`part ${run.part}`)
  }
  const { ending } = run
  if (ending) {
    mark("page")
    const page = { name: "summary", run, hasLight: true, opened: [] } as never
    for (let i = 0; i < PAGE_SECONDS * STEPS_PER_SECOND; i += 1)
      told.push({ score: scoreOf(page), air: null, cues: [] })
  }
  return { told, marks, ending }
}
