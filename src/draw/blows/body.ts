import { clamp01, mix } from "../between"
import { easeOut } from "../pose"
import type { Gives, Way } from "./gives"

/** How a foe is pressed out of its shape. At 1 and 0 it isn't. */
export type Pressed = Readonly<{
  wide: number
  tall: number
  aside: number
  /** How far it is turned about its feet, and how far its upper end leans out. */
  turn: number
  lean: number
}>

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

/** How long each way goes on, and how fast it goes to and fro. */
const WAYS: Readonly<Record<Way, Readonly<{ steps: number; pace: number }>>> = {
  rocks: { steps: 30, pace: 0.42 },
  sways: { steps: 38, pace: 0.3 },
  rings: { steps: 20, pace: 1.7 },
  wobbles: { steps: 34, pace: 0.62 },
  flaps: { steps: 30, pace: 0.52 },
  plumps: { steps: 32, pace: 0.34 },
  bounces: { steps: 34, pace: 0.55 },
}
/** How far the lightest body goes, in radians or as a part of its size. */
const TURNS = 0.24
const LEANS = 0.34
const SWELLS = 0.22

const STILL = { wide: 1, tall: 1, turn: 0, lean: 0 }

/** What a body does after the blow, less and less. */
const goesOn = (
  { way, far }: Gives,
  age: number,
  light: number,
  direction: number,
): typeof STILL => {
  const { steps, pace } = WAYS[way]
  const much = far * light * (1 - clamp01(age / steps)) ** 1.6
  const swing = Math.sin(age * pace) * much
  const lean = direction * swing * LEANS
  const swells = swing * SWELLS
  switch (way) {
    case "rocks":
      return { ...STILL, turn: direction * swing * TURNS }
    case "sways":
      return { ...STILL, lean }
    case "rings":
      return { ...STILL, lean: lean * 0.3, wide: 1 + swells * 0.2 }
    case "wobbles":
      return {
        wide: 1 - swells * 0.7,
        tall: 1 + swells * 0.6,
        turn: 0,
        lean: lean * 0.7,
      }
    case "flaps": {
      // What has gone through its upper end gets to its width a little later.
      const late = Math.sin(age * pace * 1.9 - 0.9) * much
      return { ...STILL, lean, wide: 1 + late * SWELLS * 0.6 }
    }
    case "plumps":
      return { ...STILL, wide: 1 + swells, tall: 1 + swells }
    case "bounces":
      return { ...STILL, wide: 1 + swells * 1.3, tall: 1 - swells * 1.1 }
  }
}

type Kind = Readonly<{
  /** How flat, as a part of its size. */
  much: number
  direction: number
  isDown: boolean
  /** How far it rings, if it is a gong. */
  rings: number
  /** What it does after that, and how far, where 1 is the lightest foe. */
  gives?: Gives | null
  light?: number
}>

/**
 * What a blow does to the body of a foe. It is flattest while the blow stops the game, as
 * that is the one moment in which all look at it.
 */
export const createBody = (how: Kind) => {
  const { direction, isDown, rings, gives, light = 1 } = how
  const much = how.much * (gives?.flat ?? 1)
  let age = 0
  return {
    step(isFrozen: boolean) {
      if (!isFrozen) age += 1
    },
    isOver: () =>
      age >
      Math.max(
        SPRINGS_STEPS + SETTLES_STEPS,
        rings ? RINGS_STEPS : 0,
        gives ? WAYS[gives.way].steps : 0,
      ),
    now(): Pressed {
      const out = easeOut(clamp01(age / SPRINGS_STEPS))
      const left = 1 - clamp01((age - SPRINGS_STEPS) / SETTLES_STEPS)
      const along = much * mix(-1, LONG, out) * left ** 2
      const across = -along * GIVES_WAY
      const fades = (1 - clamp01(age / RINGS_STEPS)) ** 2
      const ring = rings * fades * Math.sin(age * RINGS_PACE)
      const more = gives ? goesOn(gives, age, light, direction) : STILL
      return {
        ...more,
        wide: more.wide + (isDown ? across : along) + ring,
        tall: more.tall + (isDown ? along : across) - ring * 0.5,
        // The side that was struck gives way, and the other one stays where it is.
        aside: isDown ? 0 : (Math.max(0, -along) * direction) / 2,
      }
    },
  }
}
