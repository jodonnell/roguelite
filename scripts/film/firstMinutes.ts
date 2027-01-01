import { createGame, type Game } from "@/src/session/game"
import { NO_BUTTONS } from "@/src/session/buttons"
import type { Feller } from "@/src/sim/feller"
import type { Scene } from "./scenes"

/* The first five minutes of somebody who has never seen this game, page after page. */

/** A game without a save, on the first page that has this name. */
const fresh = (name: Game["screen"]["name"]): Game => {
  const saved = new Map<string, string>()
  const game = createGame({
    seed: 5,
    storage: {
      getItem: (key) => saved.get(key) ?? null,
      setItem: (key, value) => void saved.set(key, value),
    },
  })
  for (let i = 0; i < 600 && game.screen.name !== name; i += 1) {
    game.step({ ...NO_BUTTONS, confirm: i % 20 === 1 })
  }
  return game
}

/** The first of all has fallen with so much gold, and somebody presses on every second. */
const firstFall = (gold: number) => (): Scene => {
  const game = fresh("run")
  const felledBy: Feller = {
    type: "foe",
    kind: "candleback",
    isChampion: false,
  }
  if (game.screen.name === "run") {
    Object.assign(game.screen.run, { ending: "fallen", endingSteps: 0 })
    Object.assign(game.screen.run, { felledBy, gold })
  }
  return {
    game,
    steps: 1300,
    paints: 9000,
    step: (buttons, at) =>
      game.step({ ...buttons, confirm: at > 330 && at % 120 < 4 }),
  }
}

export const firstMinutesFilms = {
  "minutes-fall": firstFall(60),
}
