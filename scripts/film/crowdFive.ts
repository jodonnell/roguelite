import { heroes, type HeroName } from "@/src/sim/heroes"
import { enterRoom } from "@/src/sim/doors"
import { seedRandom } from "@/src/sim/random"
import { stepRun } from "@/src/sim/run"
import { createBot, LEVELS } from "../../test/bot/bot"
import { outfitFor, startWith } from "../../test/bot/measure"
import { gameOf, type Scene } from "./stage"

/*
 * Real rooms of Where It Is Written with all who are in them, played by the bot that is
 * like a player: its monsters side by side. Each is a castle, a room of it, and when the
 * film begins. The numbers are those of moments in which several act at once.
 */

const PART = 4
const SPENT = 17_000
const GONE = 15
const STEPS = 180
/** All who are there are painted by then. */
const PAINTS = 6000

const moment = (seed: number, room: number, from: number) => (): Scene => {
  const names = Object.keys(heroes) as HeroName[]
  const random = 1000 + seed * 7919
  const hero = names[seed % names.length]
  const run = startWith({
    random,
    heir: { name: "Bot", hero, quirk: "storyteller" },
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
    steps: STEPS,
    paints: PAINTS,
  }
}

export const crowdFiveFilms: Readonly<Record<string, () => Scene>> = {
  "five-crowd-pendulumLoft-14": moment(14, 2, 1560),
  "five-crowd-pendulumLoft-11": moment(11, 3, 90),
  "five-crowd-pageWell-5": moment(5, 2, 450),
  "five-crowd-pageWell-19": moment(19, 2, 240),
  "five-crowd-paperBridge-2": moment(2, 2, 960),
  "five-crowd-paperBridge-15": moment(15, 4, 1920),
  "five-crowd-redPen-15": moment(15, 5, 360),
  "five-crowd-redPen-12": moment(12, 5, 0),
  "five-crowd-guardedHoard-14": moment(14, 7, 60),
  "five-crowd-guardedHoard-5": moment(5, 5, 1440),
  "five-crowd-countingRoom-1": moment(1, 2, 270),
  "five-crowd-countingRoom-9": moment(9, 4, 2460),
  "five-crowd-writingMachine-7": moment(7, 3, 60),
  "five-crowd-writingMachine-15": moment(15, 3, 60),
  "five-crowd-tornDays-13": moment(13, 1, 240),
  "five-crowd-tornDays-3": moment(3, 4, 2220),
  "five-crowd-cuckooStair-7": moment(7, 5, 810),
  "five-crowd-cuckooStair-14": moment(14, 5, 1650),
}
