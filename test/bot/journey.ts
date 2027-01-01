import { STEPS_PER_SECOND } from "@/src/sim/pace"
import type { HeroName } from "@/src/sim/heroes"
import type { Run } from "@/src/sim/state"
import type { FoeName } from "@/src/sim/foes"
import { enterRoom } from "@/src/sim/doors"
import { partOfLord, parts } from "@/src/sim/parts"
import { seedRandom } from "@/src/sim/random"
import { stepRun } from "@/src/sim/run"
import { createBot, type LevelName } from "./bot"
import { acquainted, beginRun } from "./learning"
import { isLord } from "./habits"
import { COUNTS, openness } from "./judge"
import {
  type Greed,
  levelOf,
  playLegacy,
  type Setting,
  startWith,
} from "./measure"

/*
 * Run after run, as somebody plays who keeps at it: how many it takes to get to each lord
 * and past it, what those fights are like, and what comes home.
 */

/** One fight with a lord, in seconds. */
type Fight = {
  lord: FoeName
  seconds: number
  /** In so much of that no blow at it would have counted. */
  shut: number
  /** For so much of it nobody was near it. */
  away: number
  left: number
}

/** One run of many. */
type Trip = Readonly<{
  hero: HeroName
  ending: "won" | "home" | "fallen" | "lost"
  minutes: number
  brought: number
  /** What it had on it, whatever became of that. */
  gold: number
  upgrades: number
  killer: string
  /** In which part it ended, and how many lords it met and beat on its way. */
  part: number
  met: readonly number[]
  beat: readonly number[]
  fights: readonly Fight[]
}>

const NEAR = 240

/** Looks at the fights with lords in one run. */
const watchLords = () => {
  const fights: Fight[] = []
  let hall: Run["rooms"][number] | null = null
  let whole = 1
  const healthIn = (run: Run) =>
    run.rooms[run.at].foes
      .filter(isLord)
      .reduce((sum, { health }) => sum + Math.max(0, health), 0)
  return {
    fights,
    watch(run: Run) {
      const room = run.rooms[run.at]
      if (run.at !== run.castle.boss) return
      const lords = room.foes.filter(isLord)
      if (room !== hall) {
        if (lords.length === 0) return
        hall = room
        whole = healthIn(run)
        const [{ kind: lord }] = lords
        fights.push({ lord, seconds: 0, shut: 0, away: 0, left: 1 })
      }
      const fight = fights[fights.length - 1]
      fight.left = healthIn(run) / whole
      if (lords.length === 0) return
      const step = 1 / STEPS_PER_SECOND
      fight.seconds += step
      const isOpen = lords.some((foe) => openness(foe, run) >= COUNTS)
      const isNear = lords.some(({ x }) => Math.abs(x - run.hero.x) < NEAR)
      fight.shut += isOpen ? 0 : step
      fight.away += isNear ? 0 : step
    },
  }
}

export const playJourney = (
  seed: number,
  level: LevelName,
  most: number,
  greed?: Greed,
  knobs?: Setting["knobs"],
): Trip[] => {
  const watched: ReturnType<typeof watchLords>[] = []
  const results = playLegacy(seed, level, most, undefined, false, greed, {
    knobs,
    watch() {
      const lords = watchLords()
      watched.push(lords)
      return lords.watch
    },
  })
  return results.map((result, i) => ({
    hero: result.hero,
    ending: result.ending,
    minutes: result.steps / STEPS_PER_SECOND / 60,
    brought: result.brought ?? 0,
    gold: result.gold,
    upgrades: result.upgrades,
    killer: result.killer,
    part: result.legs.at(-1)?.part ?? 0,
    met: result.legs.flatMap((leg) => (leg.isAtBoss ? [leg.part] : [])),
    beat: result.legs.flatMap((leg) => (leg.hasBeaten ? [leg.part] : [])),
    fights: watched[i].fights,
  }))
}

/** So much of its health somebody has who gets to the hall of a lord. */
const HEALTH_AT_DOOR = 0.8
const LONGEST_FIGHT = 4 * 60 * STEPS_PER_SECOND
/** It has met the foes of these parts so often, and played this hero a few times. */
const SEEN = 40
const HAD_HERO = 4

/**
 * Goes to one lord again and again, as it learns him, until he is beaten or it has tried
 * so often. Tells of each fight.
 */
export const playTries = (setting: Setting, most: number): Fight[] => {
  const { boss, ringer, levels, random } = setting
  if (!boss) throw new Error("Nobody is there to fight")
  const met = parts
    .slice(0, partOfLord(boss) + 1)
    .flatMap(({ foes = [] }) => foes)
  const memory = acquainted(met, null, SEEN)
  memory.runs.set(ringer.hero, HAD_HERO)
  const all: Fight[] = []
  while (all.length < most && all.at(-1)?.left !== 0) {
    const seed = random + all.length * 7919
    const run = startWith({ ...setting, levels, random: seed })
    const { castle } = run
    enterRoom(run, castle.boss, castle.rooms[castle.boss].exits[0].door)
    run.hero.health = Math.ceil(run.stats.health * HEALTH_AT_DOOR)
    beginRun(memory, ringer.hero)
    const bot = createBot(
      run,
      levelOf(setting),
      { random: seedRandom(seed + 7) },
      false,
      undefined,
      null,
      memory,
    )
    const { fights, watch } = watchLords()
    watch(run)
    while (!run.ending && run.step < LONGEST_FIGHT) {
      stepRun(run, bot.input())
      watch(run)
      if (fights.at(-1)?.left === 0) break
    }
    all.push(...fights.slice(0, 1))
  }
  return all
}
