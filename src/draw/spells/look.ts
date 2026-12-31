import { Container } from "pixi.js"
import type { Conjured } from "@/src/sim/spells/spell"
import type { Run } from "@/src/sim/state"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"

/** What goes on around a thing: the run, and the part of a step since its last. */
type Moment = Readonly<{ run: Run; alpha: number }>

/** Something conjured, as it is seen. Its view lies where the middle of its feet is. */
export type ThingView = Readonly<{
  view: Container
  /** `time` is how long it has been what it is now, with parts of steps. */
  draw: (thing: Conjured, time: number, moment: Moment) => void
}>

/** How a found spell looks, wherever it is. */
export type SpellLook = Readonly<{
  /** What stands for it on lecterns and in the corner: no more than 44 from 0, 0. */
  emblem: Glass
  /** What flies about when it is cast. */
  colors: readonly string[]
  /** What its light does to the walls: how much red, green and blue. */
  light: readonly [number, number, number]
  /** What has to be painted before it is cast. */
  pictures: readonly Glass[]
  /** What of it lies behind foes, by its look. */
  behind?: readonly string[]
  /** Puts together what is seen of one of the things that it conjures. */
  create: (thing: Conjured) => ThingView
}>

/** Things are painted larger than they are, as foes are. */
export const SCALE = 0.75

/** A piece with a glow of this color around it, so that it stands out everywhere. */
export const glowing = (glass: Glass, color: string, reach?: number) => {
  const halo = createHalo(glass, reach)
  halo.tint = color
  halo.alpha = 0.75
  return new Container({ children: [halo, createPart(glass).view] })
}

/** From 0 to 1 in so many steps, a little too far, and back. */
export const popIn = (time: number, steps: number): number => {
  const part = Math.max(0, Math.min(1, time / steps)) - 1
  return 1 + 2.7 * part ** 3 + 1.7 * part ** 2
}
