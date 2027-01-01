import { type Buttons, NO_BUTTONS } from "@/src/session/buttons"
import type { Game } from "@/src/session/game"
import type { Run } from "@/src/sim/state"

/* How tests go through the pages of a game. */

export const wait = (game: Game, steps: number) => {
  for (let i = 0; i < steps; i += 1) game.step(NO_BUTTONS)
}
/** Longer than any page takes until it can be used. */
const SETTLES = 60
/** Lets the screen settle, then presses a button once. */
export const press = (game: Game, button: keyof Buttons) => {
  wait(game, SETTLES)
  game.step({ ...NO_BUTTONS, [button]: true })
  game.step(NO_BUTTONS)
}
/** Lets the screen settle, then points at something with the mouse. */
export const choose = (game: Game, what: Parameters<Game["choose"]>[0]) => {
  wait(game, SETTLES)
  game.choose(what)
}
export const runOf = ({ screen }: Game): Run => {
  if (screen.name !== "run") throw new Error(`On the screen ${screen.name}`)
  return screen.run
}
