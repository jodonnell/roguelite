import { lampEye, type Look } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { NIGHT } from "./pieces"

/** What its pupils are while it strikes, or is about to. */
const RAGE = "#e81c10"

type Lamps = Readonly<{
  /** The middle of each, from left to right. One alone looks ahead. */
  at: readonly (readonly [number, number])[]
  /** Of both, or of each. */
  size: number | readonly [number, number]
  color: string
  high: string
  /** Without a hollow, they lie right on it. */
  dark?: string
}>

/** The eyes of a foe, as lamps in the dark. */
export const lamps = (
  { at, size, color, high, dark = NIGHT }: Lamps,
  look: Look,
  isRaging = false,
): Glass =>
  at.flatMap(([x, y], i) => {
    const inward = i === 0 ? 1 : -1
    const pupil = isRaging ? RAGE : undefined
    const own = typeof size === "number" ? size : size[i]
    const eye = { x, y, size: own, color, high, inward, dark, pupil } as const
    return lampEye(eye, look)
  })
