import { heroes, type HeroName } from "@/src/sim/heroes"
import { enterRoom } from "@/src/sim/doors"
import { seedRandom } from "@/src/sim/random"
import { stepRun } from "@/src/sim/run"
import { createBot, LEVELS } from "../../test/bot/bot"
import { outfitFor, startWith } from "../../test/bot/measure"
import { gameOf, type Scene } from "./stage"

/*
 * Each common monster of Over the Roofs as a player meets it: a real room, a real fight,
 * and the bot that is like a player. Each is a castle, a room of it, and when one of them
 * is a little more than a second away from winding up. `npm run film look4-` films them.
 */

const PART = 3
const SPENT = 12_000
const GONE = 10
const STEPS = 290

const moment = (seed: number, at: number, from: number) => (): Scene => {
  const names = Object.keys(heroes) as HeroName[]
  const random = 4000 + seed * 7919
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
  enterRoom(run, at, run.castle.rooms[at].exits[0].door)
  const bot = createBot(run, LEVELS.player, { random: seedRandom(seed + 7) })
  const play = () => {
    // Nobody falls.
    run.hero.health = run.stats.health
    stepRun(run, bot.input())
  }
  for (let step = 0; step < from; step += 1) play()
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

export const lookFourFilms: Readonly<Record<string, () => Scene>> = {
  "look4-buttress-highNoon": moment(10, 4, 310),
  "look4-buttress-twoStairs": moment(2, 4, 179),
  "look4-dandelord-vaneRoof": moment(1, 3, 515),
  "look4-dandelord-vaneRoof-2": moment(21, 4, 95),
  "look4-dingle-bellRopes": moment(45, 2, 162),
  "look4-dingle-twoStairs": moment(8, 3, 224),
  "look4-moonbob-chimneyRow": moment(10, 1, 362),
  "look4-moonbob-vaneRoof": moment(3, 3, 69),
  "look4-rodomontade-bellRopes": moment(4, 4, 143),
  "look4-rodomontade-twoStairs": moment(5, 1, 284),
  "look4-sockdolager-bellRopes": moment(12, 4, 434),
  "look4-sockdolager-chimneyRow": moment(2, 1, 163),
}
