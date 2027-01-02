import { enterRoom } from "@/src/sim/doors"
import type { FoeName } from "@/src/sim/foes"
import type { Foe } from "@/src/sim/foes/foe"
import { heroes, type HeroName } from "@/src/sim/heroes"
import { seedRandom } from "@/src/sim/random"
import { stepRun } from "@/src/sim/run"
import { isFoeInSight } from "@/src/sim/sight"
import type { Run } from "@/src/sim/state"
import { createBot, LEVELS } from "../../test/bot/bot"
import { outfitFor, startWith } from "../../test/bot/measure"
import { gameOf, type Scene } from "./stage"

/*
 * Each common monster of the Quiet Floor as a player meets it: in a real room with all
 * who are there, against the bot that plays like one. `npm run film quiet-fight-biter`
 * looks for the first fight in which it is in sight for a whole attack, and
 * `quiet-end-biter` for one in which it falls.
 */

const PART = 1
const SPENT = 3000
const GONE = 15
const CASTLES = 30
/** A fight is looked at for so long. */
const LONGEST = 2400
const BEFORE = 110
const names = Object.keys(heroes) as HeroName[]

const playIn = (seed: number, room: number) => {
  const random = 1000 + seed * 7919
  const run = startWith({
    random,
    heir: {
      name: "Bot",
      hero: names[seed % names.length],
      quirk: "storyteller",
    },
    levels: outfitFor(SPENT, random),
    level: "player",
    part: PART,
    gone: GONE,
  })
  run.hunter = null
  enterRoom(run, room, run.castle.rooms[room].exits[0].door)
  const bot = createBot(run, LEVELS.player, { random: seedRandom(seed + 7) })
  const play = () => {
    // Nobody falls.
    run.hero.health = run.stats.health
    stepRun(run, bot.input())
  }
  return { run, play }
}

type Moment = Readonly<{
  seed: number
  room: number
  from: number
  steps: number
}>

/** Secret ones have no door of their own. */
const isOpen = ({ castle }: Run, room: number) =>
  room !== castle.boss &&
  room !== castle.lodger &&
  castle.rooms[room].exits.length > 0

const findIn = (
  kind: FoeName,
  isEnd: boolean,
  seed: number,
  room: number,
): Moment | null => {
  const { run, play } = playIn(seed, room)
  /** Champions have a job of their own. */
  const isOne = (foe: Foe) => foe.kind === kind && !foe.reign
  if (!run.rooms[room].foes.some(isOne)) return null
  const began = new Map<number, number>()
  for (let step = 0; step < LONGEST && run.at === room; step += 1) {
    const were = run.rooms[room].foes.filter(isOne)
    play()
    const { foes } = run.rooms[room]
    for (const foe of were) {
      if (!foes.includes(foe)) {
        if (isEnd && step > BEFORE && isFoeInSight(foe, run))
          return { seed, room, from: step - BEFORE, steps: BEFORE + 70 }
        continue
      }
      if (isEnd) continue
      if (!isFoeInSight(foe, run)) began.delete(foe.id)
      else if (foe.mood === "windup" && foe.moodSteps <= 1)
        began.set(foe.id, step)
      const since = began.get(foe.id)
      if (foe.mood !== "rest" || foe.moodSteps < 50 || since === undefined)
        continue
      const from = Math.max(0, since - BEFORE)
      return { seed, room, from, steps: step - from + 40 }
    }
  }
  return null
}

/** `passes` of them are left out, to see another one. */
const find = (kind: FoeName, isEnd: boolean, passes: number): Moment => {
  let left = passes
  for (let seed = 0; seed < CASTLES; seed += 1) {
    const { run } = playIn(seed, 0)
    for (let room = 0; room < run.castle.rooms.length; room += 1) {
      if (!isOpen(run, room)) continue
      const found = findIn(kind, isEnd, seed, room)
      if (found && left === 0) return found
      if (found) left -= 1
    }
  }
  throw new Error(`There is no such fight with a ${kind}`)
}

const fight =
  (kind: FoeName, isEnd: boolean, passes = 0) =>
  (): Scene => {
    const { seed, room, from, steps } = find(kind, isEnd, passes)
    const { run, play } = playIn(seed, room)
    for (let i = 0; i < from; i += 1) play()
    // A film begins its run at a step of its own, and the fight is to go on as it was.
    let { step } = run
    return {
      game: gameOf(run),
      step() {
        run.step = step
        play()
        step = run.step
      },
      steps,
    }
  }

const ALL: readonly FoeName[] = [
  "overdue",
  "eavesdropper",
  "hushpuppet",
  "lumbago",
  "leaflet",
  "biter",
]

export const quietFights: Readonly<Record<string, () => Scene>> =
  Object.fromEntries(
    ALL.flatMap((kind) => [
      [`quiet-fight-${kind}`, fight(kind, false)],
      [`quiet-fight-2-${kind}`, fight(kind, false, 2)],
      [`quiet-end-${kind}`, fight(kind, true)],
    ]),
  )
