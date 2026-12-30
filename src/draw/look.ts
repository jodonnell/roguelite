import type { Container, Graphics } from "pixi.js"
import type { Run } from "@/src/sim/state"

/**
 * Gives the color to draw a part in. Everything is drawn twice: in its own
 * colors, and all white for the flash when it is hit.
 */
export type Paint = (color: string) => string

export const plain: Paint = (color) => color
export const white: Paint = () => "#ffffff"

export const INK = "#2b2433"

/** How each hero looks. It faces right, with its feet at 0, 0, going up from there. */
export type HeroLook = Readonly<{
  /** About 150 high, with its hand at HAND. */
  body: (g: Graphics, paint: Paint) => void
  /** Held at 0, 0, and pointing right. */
  weapon: (g: Graphics, paint: Paint) => void
  /** The color of the arc that it cuts. */
  trail: string
}>
/** A picture of a hero in the world, that shows what the run does to it. */
export type HeroFigure = Readonly<{
  view: Container
  step: (run: Run) => void
  draw: (run: Run, alpha: number) => void
}>

export const HAND = { x: 24, y: -52 }
