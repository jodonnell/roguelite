import type { Input } from "@/src/sim/input"
import type { Game } from "@/src/session/game"
import type { Run } from "@/src/sim/state"
import { gameWith } from "../sheets/hands"

/*
 * What most films begin with: a run as a game, a hero on its feet, and keys by turns.
 */

/** So many steps with these keys held down. */
export type Beat = readonly [steps: number, ...keys: (keyof Input)[]]

/** A game that shows this run, and goes on only as the film steps it. */
export const gameOf = (run: Run): Game =>
  gameWith({ name: "run", run, isPaused: false, bought: [] })

/** Puts the hero down there at once, on its feet, and looking to the right. */
export const standAt = ({ hero }: Run, x: number, y: number) => {
  Object.assign(hero, { x, wasX: x, y, wasY: y, facing: 1 })
  hero.isGrounded = true
}

/** What is held down in each step. */
export const pressesOf = (beats: readonly Beat[]): Partial<Input>[] =>
  beats.flatMap(([steps, ...keys]) =>
    Array.from({ length: steps }, () =>
      Object.fromEntries(keys.map((key) => [key, true])),
    ),
  )
