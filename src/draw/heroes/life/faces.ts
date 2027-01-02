import type { PointData } from "pixi.js"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { type Look, lampEye } from "../../glass/gaze"
import type { Glass, Shape } from "../../glass/paintPart"
import { type Mood, moodOf } from "../moves"
import type { Before } from "./life"

/* What a face shows, and where it looks. */

/** Every hero has one for each of these. */
export type Face = Mood | "glad" | "wide"
/** And some have one for these: still sore, crying out, and humming to itself. */
export type Seldom = "sore" | "cries" | "hums"
export type Faces = Readonly<
  Record<Face, Glass> & Partial<Record<Seldom, Glass>>
>

/** The foe that it minds most. */
export type Foe = Readonly<{
  /** Which way it is from the eyes of the hero, one long. */
  way: PointData
  far: number
  /** It draws back to strike. */
  isDangerous: boolean
}>

const SEES_WITHIN = 10.5 * CELL
/** One that is about to strike is looked at, even if another is this much nearer. */
const DANGER_COUNTS = 0.45

export const foeNear = ({ hero, rooms, at }: Run): Foe | null => {
  let least = SEES_WITHIN
  let nearest: Foe | null = null
  for (const foe of rooms[at].foes) {
    const x = foe.x - hero.x
    const y = foe.y - foe.height / 2 - (hero.y - hero.height * 0.7)
    const far = Math.max(1, Math.hypot(x, y))
    const isDangerous = foe.mood === "windup"
    const counts = isDangerous ? far * DANGER_COUNTS : far
    if (counts >= least || far >= SEES_WITHIN) continue
    least = counts
    nearest = { way: { x: x / far, y: y / far }, far, isDangerous }
  }
  return nearest
}

/** From this near, one that is about to strike startles it. */
const STARTLED_WITHIN = 5.5 * CELL
/** It fell farther than it could jump, and begins to wonder. */
const LONG_FALL = 5 * CELL
const GLAD_STEPS = 96
const SORE_STEPS = 46
/** Its eyes stay shut for the first of them. */
const SHUT_STEPS = 22

/** What happens to it, in its face, or null if that is nothing. */
const felt = (moment: Before): Face | Seldom | null => {
  const { run, hero, foe, fall, fallen, sinceHurt, sinceWon } = moment
  if (hero.move === "hurt" || run.ending === "fallen") return "cries"
  if (run.ending) return "glad"
  if (hero.move !== "free") return null
  const isFallingFar = fall === 1 && fallen > LONG_FALL
  if (isFallingFar || (foe?.isDangerous && foe.far < STARTLED_WITHIN))
    return "wide"
  if (sinceHurt < SORE_STEPS) return "sore"
  return sinceWon < GLAD_STEPS ? "glad" : null
}

/** What its face shows, out of those that it has. */
export const faceOf = (
  moment: Before,
  eyes: Faces,
  own?: (moment: Before) => Face | Seldom | null,
): Face | Seldom => {
  const face = felt(moment) ?? own?.(moment) ?? moodOf(moment.run)
  if (eyes[face]) return face
  return face === "cries" || moment.sinceHurt < SHUT_STEPS ? "hurt" : "tired"
}

type Lamp = Readonly<{
  x: number
  y?: number
  size: number
  color: string
  high: string
}>

/** An eye that is pressed up into an arch by a smile: what is left of the lamp. */
export const gladEye = ({ x, y = 0, size, color, high }: Lamp): Shape => ({
  points: [
    -1.3, 0.6, -0.95, -0.45, 0, -1, 0.95, -0.45, 1.3, 0.6, 0.6, 0.12, 0, -0.1,
    -0.6, 0.12,
  ].map((value, i) => (i % 2 ? y : x) + value * size),
  colors: [color],
  light: 1.75,
  outer: 2,
  painted: { deep: color, high, relief: 0.5 },
})

type Eyes = Omit<Lamp, "x"> &
  Readonly<{
    /** From the middle of each to the middle between them. */
    apart: number
    hasLash?: boolean
  }>

export const gladEyes = ({ apart, ...eyes }: Eyes): Glass =>
  [-apart, apart].map((x) => gladEye({ ...eyes, x }))

/** Two eyes, each with a look of its own: the far one and the near one. */
export const twoEyes = (
  { apart, y = 0, size, color, high, hasLash }: Eyes,
  far: Look,
  near: Look,
): Glass =>
  ([-1, 1] as const).flatMap((side) =>
    lampEye(
      {
        x: side * apart,
        y,
        size,
        color,
        high,
        inward: side < 0 ? 1 : -1,
        hasLash,
      },
      side < 0 ? far : near,
    ),
  )
