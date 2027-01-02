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
 * film begins. The numbers are those of moments in which many large ones, or several who attack, are in the picture.
 */

const PART = 4
const SPENT = 17_000
const GONE = 15
const STEPS = 180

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
  }
}

export const crowdFiveFilms: Readonly<Record<string, () => Scene>> = {
  "five-crowd-countingRoom-13": moment(13, 3, 2070),
  "five-crowd-countingRoom-2": moment(2, 1, 2580),
  "five-crowd-cuckooStair-19": moment(19, 5, 930),
  "five-crowd-guardedHoard-11": moment(11, 6, 210),
  "five-crowd-guardedHoard-8": moment(8, 5, 930),
  "five-crowd-pageWell-14": moment(14, 1, 1380),
  "five-crowd-pageWell-5": moment(5, 2, 150),
  "five-crowd-paperBridge-15": moment(15, 4, 3390),
  "five-crowd-paperBridge-2": moment(2, 2, 360),
  "five-crowd-pendulumLoft-11": moment(11, 3, 3150),
  "five-crowd-pendulumLoft-3": moment(3, 3, 2610),
  "five-crowd-redPen-0": moment(0, 4, 180),
  "five-crowd-redPen-15": moment(15, 5, 330),
  "five-crowd-tornDays-11": moment(11, 4, 480),
  "five-crowd-tornDays-19": moment(19, 3, 1320),
  "five-crowd-writingMachine-5": moment(5, 3, 240),
}
