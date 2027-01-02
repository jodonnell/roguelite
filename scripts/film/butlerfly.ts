import { enterRoom } from "@/src/sim/doors"
import { type HeroName } from "@/src/sim/heroes"
import { statsOf } from "@/src/sim/heirs"
import { partOfLord } from "@/src/sim/parts"
import { seedRandom } from "@/src/sim/random"
import { startRun, stepRun } from "@/src/sim/run"
import { NO_INPUT } from "@/src/sim/input"
import { PHASES } from "@/src/sim/foes/butlerfly"
import { sendBack } from "@/src/sim/shotWays"
import { createBot, LEVELS, type LevelName } from "../../test/bot/bot"
import { outfitFor } from "../../test/bot/measure"
import { createOneThing } from "../../test/bot/oneThing"
import { gameWith } from "../sheets/hands"
import type { Scene } from "./scenes"

/** What a family has spent when it gets there. */
const SPENT = 2000

/** A bot has dinner. It gets up again, so that all of it is seen. */
const dinner = (
  hero: HeroName,
  {
    skips = 0,
    left = Infinity,
    steps = 900,
    seed = 1000,
    level = "decent" as LevelName,
  },
) => {
  const heir = { name: "Bot", hero, quirk: "storyteller" } as const
  const levels = outfitFor(SPENT, seed)
  const part = partOfLord("longTable")
  const stats = statsOf(heir, levels, { worn: {} })
  const run = startRun({
    color: 0,
    random: seed,
    heir,
    levels,
    stats,
    part,
    last: part,
    lord: "longTable",
  })
  const { boss, rooms } = run.castle
  enterRoom(run, boss, rooms[boss].exits[0].door)
  const bot = createBot(run, LEVELS[level], { random: seedRandom(seed + 7) })
  const step = () => {
    stepRun(run, bot.input())
    if (!run.ending) run.hero.health = run.stats.health
  }
  const { foes } = run.rooms[boss]
  const isPast = () => foes[0].cracks >= skips && foes[0].health <= left
  for (let i = 0; skips > 0 && !isPast() && i < 9000; i += 1) step()
  const game = gameWith({ name: "run", run, isPaused: false, bought: [] })
  return { game, run, steps, step }
}

/** One thing that he does, and a hero who hits back what he throws, if that is asked. */
const does =
  (attack: string, cracks = 0, isHitBack = false, at = 1220) =>
  (): Scene => {
    const { game, run } = dinner("bellguard", { steps: 0 })
    const [foe] = run.rooms[run.at].foes
    for (let i = 0; i < 120; i += 1) stepRun(run, NO_INPUT)
    Object.assign(foe, { cracks, attack, mood: "windup", moodSteps: 0, x: 800 })
    foe.facing = 1
    Object.assign(run.hero, { x: at, y: foe.homeY, facing: -1 })
    if (foe.tray) foe.tray = { ...foe.tray, dishes: PHASES[cracks].tower }
    const step = () => {
      run.hero.health = run.stats.health
      const coming = run.shots.find(({ look }) => look === attack)
      if (isHitBack && coming && !coming.isFriendly && coming.x > 1130)
        sendBack(run, coming)
      stepRun(run, NO_INPUT)
    }
    return { game, steps: isHitBack ? 330 : 190, step }
  }

const ALL_OF_IT = [
  ["cloche", 0],
  ["lid", 0],
  ["napkin", 0],
  ["china", 0],
  ["tray", 0],
  ["cloth", 0],
  ["above", 1],
  ["soup", 1],
  ["pudding", 2],
] as const
/** All that he does, one after the other, to somebody who never gets out of his way. */
const doesAll = (): Scene => {
  const { game, run } = dinner("bellguard", { steps: 0 })
  const [foe] = run.rooms[run.at].foes
  for (let i = 0; i < 120; i += 1) stepRun(run, NO_INPUT)
  let next = 0
  const step = () => {
    run.hero.health = run.stats.health
    const isOver = foe.mood === "idle" || foe.attack === "breath"
    if (isOver && foe.moodSteps > 20 && next < ALL_OF_IT.length) {
      const [attack, cracks] = ALL_OF_IT[next]
      next += 1
      const now = { cracks, attack, mood: "windup", moodSteps: 0, x: 760, facing: 1 } // prettier-ignore
      Object.assign(foe, now)
      // Only whoever stays at his feet has the dome clapped over it.
      const far = attack === "lid" ? 120 : 330
      Object.assign(run.hero, { x: foe.x + far, y: foe.homeY, facing: -1 })
      const { tower } = PHASES[cracks]
      if (foe.tray) foe.tray = { ...foe.tray, dishes: tower, row: [], stays: 0, isBare: false } // prettier-ignore
    }
    stepRun(run, NO_INPUT)
  }
  return { game, steps: 1700, step }
}

/** Somebody walks up to him and only swings, with the health of a player who did so. */
const stoodAt = (): Scene => {
  const { game, run } = dinner("bellguard", { steps: 0 })
  run.stats.health = 146
  run.hero.health = 146
  const hands = createOneThing(run, "strikes")
  return { game, steps: 1100, step: () => stepRun(run, hands.input()) }
}

/** The Butlerfly, from when somebody comes to dinner until he sits down himself. */
export const butlerflyFilms: Readonly<Record<string, () => Scene>> = {
  "butlerfly-does-cloche": does("cloche"),
  "butlerfly-does-lid": does("lid", 0, false, 920),
  "butlerfly-misses-lid": does("lid"),
  "butlerfly-does-napkin": does("napkin"),
  "butlerfly-does-china": does("china"),
  "butlerfly-does-above": does("above", 1),
  "butlerfly-does-soup": does("soup", 1),
  "butlerfly-does-cloth": does("cloth", 1),
  "butlerfly-does-tray": does("tray", 1, true),
  "butlerfly-does-pudding": does("pudding", 2, true),
  "butlerfly-does-all": doesAll,
  "butlerfly-stood-at": stoodAt,
  "butlerfly-meets": () => dinner("bellguard", {}),
  "butlerfly-above": () => dinner("foxglove", { skips: 1 }),
  // As one who is like a real player sees him.
  "butlerfly-first": () => dinner("foxglove", { level: "player", steps: 1500 }),
  "butlerfly-tails": () =>
    dinner("warhorse", { level: "player", skips: 1, steps: 1500 }),
  "butlerfly-burns": () =>
    dinner("bellguard", { level: "player", skips: 2, steps: 1500 }),
  "butlerfly-dessert": () => dinner("grandmother", { skips: 2, steps: 1260 }),
  "butlerfly-ends": () =>
    dinner("grandmother", { skips: 2, left: 50, steps: 460 }),
}
