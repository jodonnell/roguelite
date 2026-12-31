import type { Box } from "@/src/sim/body"
import { overlaps } from "@/src/sim/body"
import type { PointData } from "pixi.js"

/*
 * What is written over a room, such as the name of a champion: where it is on the
 * screen. Whatever is said in the room itself keeps clear of it.
 */

type Sign = "champion" | "waves"

const signs = new Map<Sign, Box>()

/** Says where a sign is now, or that it isn't there. */
export const hangSign = (sign: Sign, box: Box | null) => {
  if (box) signs.set(sign, box)
  else signs.delete(sign)
}

/** Where the signs are in the room, of which this corner is seen. */
export const signsOver = ({ x, y }: PointData): Box[] =>
  [...signs.values()].map(({ left, right, top, bottom }) => ({
    left: left + x,
    right: right + x,
    top: top + y,
    bottom: bottom + y,
  }))

/** How far something has to go down to be under all signs that it is on. */
export const downFromSigns = (box: Box): number => {
  let down = 0
  const under = [...signs.values()].toSorted((a, b) => a.top - b.top)
  for (const sign of under) {
    const moved = { ...box, top: box.top + down, bottom: box.bottom + down }
    if (overlaps(moved, sign)) down += sign.bottom - moved.top
  }
  return down
}
