import type { Container } from "pixi.js"
import type { Run } from "@/src/sim/state"

/**
 * Gives the color to draw a part in. Everything is drawn twice: in its own
 * colors, and all white for the flash when it is hit.
 */
export type Paint = (color: string) => string

export const plain: Paint = (color) => color
export const white: Paint = () => "#ffffff"

export const INK = "#2b2433"

/** A picture of a hero in the world, that shows what the run does to it. */
export type HeroFigure = Readonly<{
  view: Container
  step: (run: Run) => void
  draw: (run: Run, alpha: number) => void
}>
