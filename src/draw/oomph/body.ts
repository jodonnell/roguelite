import { clamp01, mix } from "../between"
import { easeOut } from "../pose"

/** How a foe is pressed out of its shape. At 1 and 0 it isn't. */
export type Pressed = Readonly<{ wide: number; tall: number; aside: number }>

/** From flat at the blow to long in flight, and back to its own shape. */
const SPRINGS_STEPS = 4
const SETTLES_STEPS = 12
/** It gets as long as this, as a part of how flat it was. */
const LONG = 0.8
/** What it loses one way, it gains the other way by this part. */
const GIVES_WAY = 0.65
/** A gong trembles for so long, and so fast. */
const RINGS_STEPS = 34
const RINGS_PACE = 1.9

type Kind = Readonly<{
  /** How flat, as a part of its size. */
  much: number
  direction: number
  isDown: boolean
  /** How far it rings, if it is a gong. */
  rings: number
}>

/**
 * What a blow does to the body of a foe. It is flattest while the blow stops the game: it
 * used to stand there as if nothing had been, in the one moment in which all look at it.
 */
export const createBody = (how: Kind) => {
  const { much, direction, isDown, rings } = how
  let age = 0
  return {
    step(isFrozen: boolean) {
      if (!isFrozen) age += 1
    },
    isOver: () =>
      age > Math.max(SPRINGS_STEPS + SETTLES_STEPS, rings ? RINGS_STEPS : 0),
    now(): Pressed {
      const out = easeOut(clamp01(age / SPRINGS_STEPS))
      const left = 1 - clamp01((age - SPRINGS_STEPS) / SETTLES_STEPS)
      const along = much * mix(-1, LONG, out) * left ** 2
      const across = -along * GIVES_WAY
      const fades = (1 - clamp01(age / RINGS_STEPS)) ** 2
      const ring = rings * fades * Math.sin(age * RINGS_PACE)
      return {
        wide: 1 + (isDown ? across : along) + ring,
        tall: 1 + (isDown ? along : across) - ring * 0.5,
        // The side that was struck gives way, and the other one stays where it is.
        aside: isDown ? 0 : (Math.max(0, -along) * direction) / 2,
      }
    },
  }
}
