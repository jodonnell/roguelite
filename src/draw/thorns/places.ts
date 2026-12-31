import type { Box } from "@/src/sim/body"
import { THORN_LONG } from "./thorn"

/** Where a thorn stands, and which way it points: up at 0, and to the right after that. */
type ThornPlace = Readonly<{ x: number; y: number; angle: number }>

/** About so far they are from each other. */
const APART = 31
const FEWEST = 6
/** How round the corners are, as a part of the shorter side, and at most. */
const ROUND = 0.5
const MOST_ROUND = 34

/**
 * Around the edge of a box with round corners, evenly, and pointing away from it. They
 * begin in the middle of its top, so that both of its sides are alike.
 */
const aroundBox = ({ left, right, top, bottom }: Box): ThornPlace[] => {
  const [width, height] = [right - left, bottom - top]
  const round = Math.min(MOST_ROUND, Math.min(width, height) * ROUND)
  const [wide, high] = [width / 2 - round, height / 2 - round]
  const corner = (round * Math.PI) / 2
  const long = 4 * (wide + high + corner)
  // An even number has one at the top and one at the bottom.
  const count = Math.max(FEWEST, 2 * Math.round(long / APART / 2))
  const [x, y] = [(left + right) / 2, (top + bottom) / 2]
  return Array.from({ length: count }, (_, i) => {
    const at = (i / count) * long
    // Only the right half is worked out, and the left is the same turned over.
    const isLeft = at > long / 2
    let rest = isLeft ? long - at : at
    const put = (px: number, py: number, angle: number): ThornPlace =>
      isLeft
        ? { x: x - px, y: y + py, angle: -angle }
        : { x: x + px, y: y + py, angle }
    if (rest <= wide) return put(rest, -high - round, 0)
    rest -= wide
    const bend = (px: number, py: number, from: number) => {
      const angle = from + (rest / corner) * (Math.PI / 2)
      const out = [Math.sin(angle) * round, -Math.cos(angle) * round]
      return put(px + out[0], py + out[1], angle)
    }
    if (rest <= corner) return bend(wide, -high, 0)
    rest -= corner
    if (rest <= high * 2) return put(wide + round, rest - high, Math.PI / 2)
    rest -= high * 2
    if (rest <= corner) return bend(wide, high, Math.PI / 2)
    rest -= corner
    return put(wide - rest, high + round, Math.PI)
  })
}

/** A thorn whose tip is nearer than this to something else that hurts is left out. */
const NEAR = 14

const isNear = (
  { x, y, angle }: ThornPlace,
  { left, right, top, bottom }: Box,
): boolean => {
  const [px, py] = [
    x + Math.sin(angle) * THORN_LONG,
    y - Math.cos(angle) * THORN_LONG,
  ]
  const isBeside = px > left - NEAR && px < right + NEAR
  return isBeside && py > top - NEAR && py < bottom + NEAR
}

/** Around all of these as if they were one thing, with none between two of them. */
export const thornsAround = (boxes: readonly Box[]): ThornPlace[][] =>
  boxes.map((box) =>
    aroundBox(box).filter((place) =>
      boxes.every((other) => other === box || !isNear(place, other)),
    ),
  )
