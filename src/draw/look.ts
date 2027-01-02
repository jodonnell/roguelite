import type { Container, PointData } from "pixi.js"
import type { Run } from "@/src/sim/state"

export const INK = "#2b2433"

/** A place on a hero, however it is posed, and which way is up there. */
export type Spot = Readonly<PointData & { turn: number }>

/** Where something can be hung on a hero. */
export type Spots = Readonly<{
  /** On top of whatever is on its head. */
  crown: Spot
  back: Spot
  /** Where its weapon is held, and the end of that. */
  hand: Spot
  tip: Spot
}>

/** A picture of a hero in the world, that shows what the run does to it. */
export type HeroFigure = Readonly<{
  view: Container
  step: (run: Run) => void
  draw: (run: Run, alpha: number) => void
  /** Puts a light edge around it, from 0 to 1, so that it is found in a heap. */
  rim: (much: number) => void
  /** The light of its blade blazes up where that is now, if it leaves any. */
  blaze: (much: number) => void
  /** Where these are in the picture that was drawn last. */
  spots: () => Spots
}>
