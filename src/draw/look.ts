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

/** The legs, coat and face that all heroes begin with. */
export const drawPerson = (g: Graphics, paint: Paint, coat: string) => {
  for (const x of [-20, 4]) {
    g.roundRect(x, -20, 18, 20, 6).fill(paint(INK))
  }
  g.moveTo(-18, -74)
    .lineTo(18, -74)
    .lineTo(32, -16)
    .lineTo(-32, -16)
    .closePath()
    .fill(paint(coat))
    .stroke({ color: paint(INK), width: 5, join: "round" })
  g.circle(2, -92, 34)
    .fill(paint("#f1cda8"))
    .stroke({ color: paint(INK), width: 5 })
  for (const x of [10, 26]) g.ellipse(x, -90, 4, 7).fill(paint(INK))
}
