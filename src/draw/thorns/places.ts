import type { Box } from "@/src/sim/body"

/** Where a thorn stands, and which way it points: up at 0, and to the right after that. */
type ThornPlace = Readonly<{ x: number; y: number; angle: number }>

/** About so far they are from each other. */
const APART = 27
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

const isWithin = (x: number, y: number, { left, right, top, bottom }: Box) =>
  x > left && x < right && y > top && y < bottom

/** Around all that belongs together, with none between two parts of it. */
export const thornsAround = (boxes: readonly Box[]): ThornPlace[] =>
  boxes.flatMap((box) =>
    aroundBox(box).filter(({ x, y }) =>
      boxes.every((other) => other === box || !isWithin(x, y, other)),
    ),
  )
