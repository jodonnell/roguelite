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
/** Puts the hero right behind a door of its room. */
export const walkOut = (run: Run) => {
  const [{ side, box }] = run.rooms[run.at].doors
  const middle = { x: (box.left + box.right) / 2, y: box.bottom }
  const { hero } = run
  Object.assign(hero, middle, { vx: 0, vy: 0 })
  if (side === "left") hero.x = box.left - 1
  if (side === "right") hero.x = box.right + 1
  if (side === "top") hero.y = box.top + hero.height / 2 - 2
  if (side === "bottom") hero.y = box.bottom + hero.height
}
