import { WORTH_IT } from "@/src/sim/hunter/hunter"
import { enterRoom } from "@/src/sim/doors"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { parts } from "@/src/sim/parts"
import { seedRandom } from "@/src/sim/random"
import { stepRun } from "@/src/sim/run"
import { createBot, type LevelName } from "./bot"
import { createTally, isLord } from "./habits"
import { acquainted, beginRun, type Memory } from "./learning"
import { levelOf, playRun, type Setting, startWith } from "./measure"

/*
 * Has a bot play what a player has played, with the same hero, upgrades and things worn,
 * and counts the same things. So one sees how like that player it is: `npm run balance me`.
 */

type Start = Omit<Setting, "random" | "level" | "knobs">
const COMMON = { porridge: 4, quiltedVest: 1, whetstone: 1, cloudBoots: 1 }

/**
 * What the player had who was watched, on 2027-01-01: its best run, and three before. Some
 * steps have been joined since, so it is those that come nearest to it, in gold as well.
 */
const STARTS = {
  bellguard: {
    heir: { name: "Bot", hero: "bellguard", quirk: "ownCloud" },
    levels: {
      porridge: 5,
      quiltedVest: 2,
      whetstone: 3,
      cloudBoots: 1,
      deepPurse: 1,
      honeyThimble: 1,
      swallowRibbon: 1,
      luckyPenny: 2,
      warmPie: 1,
    },
    worn: {
      feet: { piece: "ladderBoots", tier: 0 },
      hand: { piece: "burntMitten", tier: 0 },
      head: { piece: "kingpinHat", tier: 0 },
    },
    gone: 15,
  },
  magpie: {
    heir: { name: "Bot", hero: "magpie", quirk: "storyteller" },
    levels: COMMON,
    gone: 10,
  },
  miller: {
    heir: { name: "Bot", hero: "miller", quirk: "storyteller" },
    levels: { porridge: 3, quiltedVest: 1, whetstone: 1 },
    gone: 9,
  },
  foxglove: {
    heir: { name: "Bot", hero: "foxglove", quirk: "storyteller" },
    levels: COMMON,
    gone: 12,
  },
} satisfies Record<string, Start>
export type StartName = keyof typeof STARTS

/** What it had left at the door of the lord. */
const HEALTH_AT_DOOR = 88
/** So often it had seen the foes of the first part by its best run, and no lord. */
const SEEN = 60
/** And by the others, in each of which it had a hero that was new to it. */
const SEEN_BEFORE = 20

const memoryFor = (start: StartName): Memory =>
  start === "bellguard"
    ? acquainted(parts[0].foes ?? [], "bellguard", SEEN)
    : acquainted(parts[0].foes ?? [], null, SEEN_BEFORE)

/** Its way through the first part, up to the hall of the lord. */
export const playItsWay = (
  name: StartName,
  random: number,
  level: LevelName,
  knobs?: Setting["knobs"],
) => {
  const { tally, watch, end } = createTally()
  const start: Start = STARTS[name]
  const { result } = playRun({
    ...start,
    random,
    level,
    knobs,
    until: "hall",
    looksAround: true,
    memory: memoryFor(name),
    watch(run, input) {
      // The hunter was after everybody when the player was watched.
      run.gold = Math.max(run.gold, WORTH_IT)
      watch(run, input)
    },
  })
  end()
  return { ...tally, isThere: result.isAtBoss }
}

const LONGEST_FIGHT = 5 * 60 * STEPS_PER_SECOND

/** Its fight with that lord, from the door on. */
export const playItsLord = (
  random: number,
  level: LevelName,
  knobs?: Setting["knobs"],
) => {
  const memory = memoryFor("bellguard")
  const start: Start = STARTS.bellguard
  const run = startWith({ ...start, random, level, boss: "bellChamber" })
  const { boss, rooms } = run.castle
  enterRoom(run, boss, rooms[boss].exits[0].door)
  run.hero.health = HEALTH_AT_DOOR
  beginRun(memory, run.heir.hero)
  const keeper = { random: seedRandom(random + 7) }
  const bot = createBot(
    run,
    levelOf({ level, knobs }),
    keeper,
    false,
    undefined,
    null,
    memory,
  )
  const { tally, watch, end } = createTally()
  const left = () =>
    run.rooms[boss].foes
      .filter(isLord)
      .reduce((sum, { health }) => sum + Math.max(0, health), 0)
  const whole = left()
  while (!run.ending && left() > 0 && tally.steps < LONGEST_FIGHT) {
    const input = bot.input()
    stepRun(run, input)
    watch(run, input)
  }
  end()
  return { ...tally, isWon: left() === 0, left: left() / whole }
}
