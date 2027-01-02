import { parentPort } from "node:worker_threads"
import { enterRoom } from "@/src/sim/doors"
import type { Foe } from "@/src/sim/foes/foe"
import { heroes, type HeroName } from "@/src/sim/heroes"
import { holdersOf } from "@/src/sim/hunter/hunter"
import { seedRandom } from "@/src/sim/random"
import { isWon } from "@/src/sim/room"
import { stepRun } from "@/src/sim/run"
import { isFoeInSight } from "@/src/sim/sight"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { createBot, LEVELS } from "../../test/bot/bot"
import { outfitFor, startWith } from "../../test/bot/measure"

/*
 * Plays the fights of one castle for `scripts/sight.mjs`, room by room, and finds out for how long
 * nobody was in sight, and whose fault that was.
 */

/** What a family has spent when it gets to each part. */
const SPENT = [1500, 3000, 7000, 14_000, 20_000]
const GONE = 12
/** One that takes longer is one that the bot is lost in. */
const LONGEST = 90 * 60
/** As `seek.ts` has it. */
const GAVE_UP = -120
/** Shorter than this nobody searches. */
const SEARCHES = 90

type Job = Readonly<{ part: number; seed: number; only: readonly string[] }>

const beginIn = ({ part, seed }: Job, room: number): Run => {
  const random = 1000 + seed * 7919
  const names = Object.keys(heroes) as HeroName[]
  const run = startWith({
    random,
    heir: {
      name: "Bot",
      hero: names[seed % names.length],
      quirk: "storyteller",
    },
    levels: outfitFor(SPENT[part], random),
    level: "player",
    part,
    gone: GONE,
  })
  run.hunter = null
  if (room !== run.at)
    enterRoom(run, room, run.castle.rooms[room].exits[0].door)
  return run
}

/** Why one that is alive isn't where the hero is. */
const whyOf = (foe: Foe, { hero }: Run): string => {
  if (foe.isAsleep) return "asleep"
  if (kindOf(foe.kind).hangs) return "hangs"
  if (foe.mood !== "idle") return "busy"
  const isNear =
    Math.abs(foe.x - hero.x) < 1100 && Math.abs(foe.y - hero.y) < 800
  const up =
    foe.y < hero.y - 200 ? "above" : foe.y > hero.y + 200 ? "below" : "level"
  return `${kindOf(foe.kind).flies ? "flies" : "walks"} ${up}${isNear ? "" : " far"}`
}

const fightIn = (job: Job, room: number) => {
  const run = beginIn(job, room)
  const bot = createBot(run, LEVELS.player, {
    random: seedRandom(job.seed + 7),
  })
  const here = run.rooms[room]
  const began = run.step
  const why: Record<string, number> = {}
  const kinds: Record<string, number> = {}
  let unseen = 0
  let searched = 0
  let between = 0
  /** What of that was before the first of them was seen. */
  let first = 0
  let hasSeen = false
  /** Who found no way, or was stuck on it, and where. */
  const gaveUp: Record<string, number> = {}
  let now = 0
  let longest = 0
  let hits = 0
  let lost = 0
  let together = 0
  while (!isWon(here) && run.at === room && run.step - began < LONGEST) {
    // Nobody falls.
    run.hero.health = run.stats.health
    const were = new Map(here.foes.map((foe) => [foe, foe.seeks]))
    stepRun(run, bot.input())
    for (const [foe, seeks] of were) {
      // Only who has just given up counts from so far below.
      if (foe.unseen !== GAVE_UP || foe.seeks) continue
      const at = `${foe.kind} ${seeks?.way.length ? "stuck" : "no way"} ${Math.floor(foe.x / 60)},${Math.round(foe.y / 60)} to ${Math.floor(run.hero.x / 60)},${Math.round(run.hero.y / 60)}`
      gaveUp[at] = (gaveUp[at] ?? 0) + 1
    }
    for (const event of run.events)
      if (event.type === "heroHurt") {
        hits += 1
        lost += event.damage
      }
    const foes = holdersOf(here)
    const isSeen = foes.some((foe) => isFoeInSight(foe, run))
    together += foes.filter((foe) => isFoeInSight(foe, run)).length
    if (foes.length === 0) between += 1
    hasSeen ||= isSeen
    if (!hasSeen) first += 1
    if (isSeen || foes.length === 0) {
      now = 0
      continue
    }
    now += 1
    unseen += 1
    if (now > SEARCHES) searched += 1
    longest = Math.max(longest, now)
    const [nearest] = foes.toSorted(
      (a, b) =>
        Math.hypot(a.x - run.hero.x, a.y - run.hero.y) -
        Math.hypot(b.x - run.hero.x, b.y - run.hero.y),
    )
    const reason = whyOf(nearest, run)
    why[reason] = (why[reason] ?? 0) + 1
    kinds[nearest.kind] = (kinds[nearest.kind] ?? 0) + 1
  }
  return {
    room: run.castle.rooms[room].template,
    part: job.part,
    seed: job.seed,
    screens: here.screens.length,
    isWon: isWon(here),
    left: holdersOf(here).map(({ kind }) => kind),
    steps: run.step - began,
    unseen,
    searched,
    between,
    first,
    gaveUp,
    longest,
    hits,
    lost,
    together,
    why,
    kinds,
  }
}

parentPort?.on("message", (job: Job) => {
  const { castle, rooms, at } = beginIn(job, 0)
  const fights = rooms.flatMap((one, room) => {
    const { template, exits } = castle.rooms[room]
    const isFight = one.foes.length > 0 && room !== castle.boss
    const isOpen = room === at || exits.length > 0
    if (!isFight || !isOpen || room === castle.lodger) return []
    if (job.only.length > 0 && !job.only.includes(template)) return []
    return [fightIn(job, room)]
  })
  parentPort?.postMessage(fights)
})
