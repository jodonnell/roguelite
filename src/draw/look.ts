import type { Container } from "pixi.js"
import type { Run } from "@/src/sim/state"

export const INK = "#2b2433"

/** A picture of a hero in the world, that shows what the run does to it. */
export type HeroFigure = Readonly<{
  view: Container
  step: (run: Run) => void
  draw: (run: Run, alpha: number) => void
}>
