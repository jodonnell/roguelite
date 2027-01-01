import type { Game } from "@/src/session/game"
import type { Run } from "@/src/sim/state"
import { NO_BUTTONS } from "@/src/session/buttons"
import { type Bot, createBot, LEVELS } from "./bot"

/*
 * Plays the game that is on the page, ringer after ringer. It is put into the page by
 * scripts/speed.mjs, which measures the game meanwhile.
 */

declare const game: Game
declare const probe: { skip: number }

let playing: { run: Run; bot: Bot } | null = null

/** Presses a button on every page for a moment, then lets go. */
const turnPages = (step: number) => ({
  ...NO_BUTTONS,
  confirm: step % 40 < 5,
})

let steps = 0
const { step } = game
Object.assign(game, {
  step() {
    const from = performance.now()
    steps += 1
    const { screen } = game
    let buttons = turnPages(steps)
    if (screen.name === "run") {
      const { run } = screen
      if (playing?.run !== run) {
        playing = { run, bot: createBot(run, LEVELS.expert, { random: steps }) }
      }
      buttons = { ...NO_BUTTONS, ...playing.bot.input() }
    }
    probe.skip += performance.now() - from
    step(buttons)
  },
})
