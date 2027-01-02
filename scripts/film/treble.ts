import { NO_INPUT } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import {
  begin,
  get,
  inFight,
  MIDDLE,
  placeHero,
} from "../../test/sim/foes/duetStage"
import { createBot, LEVELS } from "../../test/bot/bot"
import type { Scene } from "./scenes"
import { gameOf } from "./stage"

/** One thing that she does, in her own hall, with somebody who stands there. */
const does =
  (attack: string, steps = 210, away = 260) =>
  () => {
    const run = inFight(3)
    const her = begin(run, "treble", attack, MIDDLE - 120)
    her.facing = 1
    const him = get(run, "huffkin")
    if (["chord", "skylark", "rope", "umbrella"].includes(attack)) {
      Object.assign(him, { mood: "windup", moodSteps: 0, attack, facing: 1 })
      him.x = attack === "rope" ? 2000 - 170 : her.x - 136
    }
    if (attack === "yodel") {
      run.rooms[run.at].foes = [her]
      her.isAlone = true
    }
    placeHero(run, her.x + away)
    return {
      game: gameOf(run),
      steps,
      step() {
        run.hero.health = run.stats.health
        stepRun(run, NO_INPUT)
      },
    } satisfies Scene
  }

/** A whole fight with both, as a player has it, who was given more blood than is fair. */
const fights = () => {
  const run = inFight(5)
  const bot = createBot(run, LEVELS.player, { random: 5 })
  return {
    game: gameOf(run),
    steps: 2400,
    step() {
      run.hero.health = Math.max(run.hero.health, run.stats.health / 2)
      stepRun(run, bot.input())
    },
  } satisfies Scene
}

/** What Dame Treble does, one after the other. */
export const trebleFilms: Readonly<Record<string, () => Scene>> = {
  "treble-fight": fights,
  "treble-timber": does("timber"),
  "treble-scale": does("scale", 260),
  "treble-chord": does("chord", 200),
  "treble-skylark": does("skylark", 230),
  "treble-yodel": does("yodel", 300),
  "treble-rope": does("rope", 180),
  "treble-umbrella": does("umbrella", 200),
}
