import { Container } from "pixi.js"
import type { ActorLook } from "@/src/sim/happenings/happening"
import { EYE_LIGHT, lampEye, type Look } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"

/** How one of those who take part is seen in a frame. */
type Pose = Readonly<{
  /** What it does, in the word of the rules, and for how many steps. */
  does: string
  since: number
  /** The time in steps. It goes on while all stands still. */
  now: number
  /** How far its mouth is open as it talks, from 0 to 1. */
  mouth: number
  /** How fast it goes, in pixels for each step. */
  pace: number
  /** What the happening counts. */
  counts: Readonly<Record<string, number>>
}>

type Figure = Readonly<{ view: Container; draw: (pose: Pose) => void }>

/** What it looks like. Its feet are at 0, 0, and it looks to the right. */
export type ActorArt = Readonly<{
  /** Its words hang so high over its feet. */
  high: number
  create: () => Figure
}>
export type ActorArts = Readonly<Record<Exclude<ActorLook, "foe">, ActorArt>>

/** A part that turns round the place where it is hung up. */
export const hung = (glass: Glass, x = 0, y = 0): Container =>
  Object.assign(createPart(glass).view, { x, y })

export const group = (...children: Container[]) => new Container({ children })

type Eye = readonly [x: number, y: number, size: number]
type GazeOptions = Readonly<{
  color?: string
  high?: string
  dark?: string
  pupil?: string
}>

const LOOKS = ["calm", "sly", "tired", "wide", "dazed", "angry"] as const
const BLINKS = 210
const BLINK_STEPS = 7

/** One or two small lamps that look out of the dark, and blink. */
export const createGaze = (
  eyes: readonly Eye[],
  {
    color = EYE_LIGHT,
    high = "#fff4c0",
    dark = "#2c1644",
    pupil,
  }: GazeOptions = {},
) => {
  const glassOf = (look: Look): Glass =>
    eyes.flatMap(([x, y, size], i) =>
      lampEye(
        { x, y, size, color, high, dark, pupil, inward: i % 2 ? -1 : 1 },
        look,
      ),
    )
  const parts = [...LOOKS, "shut" as const].map(
    (look) => [look, createPart(glassOf(look)).view] as const,
  )
  const view = group(...parts.map(([, part]) => part))
  return {
    view,
    draw(look: Look, now: number) {
      const isBlinking = now % BLINKS < BLINK_STEPS && look !== "wide"
      const wanted = isBlinking ? "tired" : look
      for (const [name, part] of parts) part.visible = name === wanted
    },
  }
}

/** Two feet that go one after the other, and how high the body rises with them. */
export const stride = (now: number, pace: number, rate = 0.34) => {
  const isGoing = Math.abs(pace) > 0.2
  const beat = now * rate
  return {
    swing: isGoing ? Math.sin(beat) : 0,
    lift: isGoing ? Math.abs(Math.sin(beat)) : 0,
  }
}
export const breathe = (now: number, seed = 0) =>
  Math.sin(now * 0.05 + seed * 1.7)
