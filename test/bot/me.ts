import { type Box, boxOf } from "@/src/sim/body"
import { enterRoom } from "@/src/sim/doors"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { parts } from "@/src/sim/parts"
import { seedRandom } from "@/src/sim/random"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { createBot, type LevelName, LEVELS } from "./bot"
import { acquainted, beginRun, type Memory } from "./learning"
import { playRun, type Setting, startWith } from "./measure"

/*
 * Has a bot play what a player has played, with the same hero, upgrades and things worn,
 * and counts the same things. So one sees how like that player it is: `npm run balance me`.
 */

/** How the play of somebody is counted, step by step. */
export type Tally = {
  steps: number
  hits: number
  lost: number
  /** How many hits came from behind its back. */
  behind: number
  felled: number
  swings: number
  /** Those that had somebody in reach, and those of them that hit nobody. */
  aimed: number
  missed: number
  /** Those that met a guard. */
  clanged: number
  /** With a lord in the room: how long that was, and how long it was far from him. */
  lordSteps: number
  farSteps: number
  /** How long a lord lay open, and for how much of that it was near him. */
  openSteps: number
  nearOpenSteps: number
}

const FAR = 6 * CELL
const NEAR = 4 * CELL
/** A swing that ends so far from somebody might have hit. */
const ALMOST = 1.25

const isLord = ({ kind }: Foe) => !!kindOf(kind).isBoss

const gapTo = ({ hero }: Run, { left, right }: Box) =>
  Math.max(left - hero.x, hero.x - right, 0)

const mayHit = (run: Run) =>
  run.rooms[run.at].foes.some((foe) => {
    const box = boxOf(foe)
    const { hero, stats } = run
    const isLevel = box.bottom > hero.y - 200 && box.top < hero.y + 20
    return isLevel && gapTo(run, box) < stats.reach * ALMOST
  })

export const createTally = () => {
  const tally: Tally = {
    steps: 0,
    hits: 0,
    lost: 0,
    behind: 0,
    felled: 0,
    swings: 0,
    aimed: 0,
    missed: 0,
    clanged: 0,
    lordSteps: 0,
    farSteps: 0,
    openSteps: 0,
    nearOpenSteps: 0,
  }
  let swing = { isAimed: false, hasHit: true, hasClanged: false }
  const endSwing = () => {
    tally.aimed += swing.isAimed ? 1 : 0
    tally.missed += swing.isAimed && !swing.hasHit ? 1 : 0
    tally.clanged += swing.hasClanged ? 1 : 0
    swing = { isAimed: false, hasHit: true, hasClanged: false }
  }
  return {
    tally,
    /** Counts what has just happened. */
    watch(run: Run) {
      const { hero } = run
      const { foes } = run.rooms[run.at]
      tally.steps += 1
      for (const event of run.events) {
        if (event.type === "swing") {
          endSwing()
          tally.swings += 1
          swing = { isAimed: false, hasHit: false, hasClanged: false }
        }
        if (event.type === "foeFell") tally.felled += 1
        if (event.type === "foeHit") swing.hasHit = true
        if (event.type === "clang") {
          swing.hasHit = true
          swing.hasClanged = true
        }
        if (event.type !== "heroHurt") continue
        tally.hits += 1
        tally.lost += event.damage
        const by = foes.find(({ id }) => id === event.foe)
        if (by && (by.x - hero.x) * hero.facing < 0) tally.behind += 1
      }
      if (hero.move === "swing") swing.isAimed ||= mayHit(run)
      const lords = foes.filter(isLord)
      if (lords.length === 0) return
      const near = Math.min(...lords.map(({ x }) => Math.abs(x - hero.x)))
      tally.lordSteps += 1
      tally.farSteps += near > FAR ? 1 : 0
      const open = lords.filter(({ mood }) => mood === "rest")
      if (open.length === 0) return
      tally.openSteps += 1
      const isNear = open.some(({ x }) => Math.abs(x - hero.x) < NEAR)
      tally.nearOpenSteps += isNear ? 1 : 0
    },
    end: endSwing,
  }
}

/** What the player had who was watched. */
const ITS: Omit<Setting, "random" | "level"> = {
  heir: { name: "Bot", hero: "bellguard", quirk: "ownCloud" },
  levels: {
    porridge: 5,
    quiltedVest: 3,
    whetstone: 3,
    cloudBoots: 1,
    deepPurse: 2,
    honeyThimble: 2,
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
}
/** What it had left at the door of the lord. */
const HEALTH_AT_DOOR = 88
/** It had seen the foes of the first part so often, and no lord. */
const SEEN = 20

/** What it knew. */
export const itsMemory = (): Memory =>
  acquainted(parts[0].foes ?? [], ITS.heir.hero, SEEN)

/** Its way through the first part, up to the hall of the lord. */
export const playItsWay = (random: number, level: LevelName) => {
  const { tally, watch, end } = createTally()
  const { result } = playRun({
    ...ITS,
    random,
    level,
    until: "hall",
    memory: itsMemory(),
    watch,
  })
  end()
  return { ...tally, isThere: result.isAtBoss, health: result.health }
}

const LONGEST_FIGHT = 5 * 60 * STEPS_PER_SECOND

/** Its fight with that lord, from the door on. */
export const playItsLord = (random: number, level: LevelName) => {
  const memory = itsMemory()
  const run = startWith({ ...ITS, random, level, boss: "bellChamber" })
  const { boss, rooms } = run.castle
  enterRoom(run, boss, rooms[boss].exits[0].door)
  run.hero.health = HEALTH_AT_DOOR
  beginRun(memory, run.heir.hero)
  const keeper = { random: seedRandom(random + 7) }
  const bot = createBot(
    run,
    LEVELS[level],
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
    stepRun(run, bot.input())
    watch(run)
  }
  end()
  return { ...tally, isWon: left() === 0, left: left() / whole }
}
