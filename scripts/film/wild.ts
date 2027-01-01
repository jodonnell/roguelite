import { type Buttons, NO_BUTTONS } from "@/src/session/buttons"
import { createGame, type Game } from "@/src/session/game"
import { wildStorage } from "@/src/session/wild"
import { type Input, NO_INPUT } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"
import { canTie } from "@/src/sim/wild/ribbon"
import type { WildName } from "@/src/sim/wild/wild"
import { type Bot, createBot, LEVELS } from "../../test/bot/bot"
import type { Scene } from "./scenes"

/* The ideas that are only tried out, as a bot plays them from the first step of a run. */

const SECONDS = 20
const STEPS = SECONDS * 60

const gameOf = (wild: WildName, seed: number, heir: number): Game => {
  const texts = new Map<string, string>()
  const storage = {
    getItem: (key: string) => texts.get(key) ?? null,
    setItem: (key: string, text: string) => void texts.set(key, text),
  }
  const game = createGame({
    storage: wildStorage(storage, wild, seed),
    seed,
    wild,
  })
  for (let i = 0; game.screen.name !== "run" && i < 2000; i += 1) {
    const { screen } = game
    const isThere = screen.name !== "heirs" || screen.chosen === heir
    const isPressed = i % 40 < 5
    game.step({
      ...NO_BUTTONS,
      confirm: isPressed && isThere,
      right: isPressed && !isThere,
    })
  }
  if (game.screen.name === "run") {
    // Nothing of its own that one could take for the idea.
    const { run } = game.screen
    run.heir = { ...run.heir, quirk: "storyteller", second: undefined }
  }
  return game
}

/** It goes to the one that kneels, and takes it along. */
const takes = (run: Run): Partial<Input> | null => {
  const { kneeling, tied } = run.wild ?? {}
  if (!kneeling || tied) return null
  const away = kneeling.x - run.hero.x
  return {
    right: away > 80,
    left: away < -80,
    // For a moment, so that one can read what there is to do.
    up: canTie(run) && run.step % 50 === 0,
  }
}

/** What the shadow is taught: three blows ahead, one in a jump, a plunge, and back. */
const dance = (run: Run): Partial<Input> | null => {
  const { again } = run.wild ?? {}
  if (!again || again.mood === "knows") return null
  if (again.mood === "waits") return { attack: run.step > 50 && run.step < 53 }
  const at = again.frames.length
  const isIn = (from: number, to: number) => at >= from && at < to
  const blows = [26, 52, 104, 190, 216].some((from) => isIn(from, from + 3))
  return {
    right: isIn(10, 90),
    left: isIn(160, 200),
    jump: isIn(84, 104),
    down: isIn(120, 150),
    attack: blows || isIn(124, 127),
  }
}

const played =
  (wild: WildName, seed: number, heir = 0) =>
  (): Scene => {
    const game = gameOf(wild, seed, heir)
    let of: Run | null = null
    let bot: Bot | null = null
    const step = (buttons: Buttons) => {
      const { screen } = game
      if (screen.name !== "run") return game.step(buttons)
      const { run } = screen
      if (of !== run) bot = createBot(run, LEVELS.decent, { random: seed })
      of = run
      const own = takes(run) ?? dance(run) ?? bot?.input()
      game.step({ ...buttons, ...NO_INPUT, ...own })
    }
    return { game, steps: STEPS, step }
  }

export const wildFilms = {
  "wild-ribbon": played("ribbon", 1),
  "wild-again": played("again", 1, 2),
}
