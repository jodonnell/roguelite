import type { Box } from "@/src/sim/body"
import { kindOf } from "@/src/sim/stepFoes"
import type { Run } from "@/src/sim/state"
import type { Corner } from "../hud/clear"
import { STAGE_HEIGHT, STAGE_WIDTH } from "../stage"

/** The "!" of a foe that winds up is above it, and takes up this much. */
const SIGN = { width: 44, height: 84 }
/** A hero is drawn larger than it can be hit, most of all its head. */
const HERO = { width: 128, height: 152 }
const EDGE = 12

/** Middle and size of something that is put somewhere. */
type Size = Readonly<{ width: number; height: number }>
type Place = Readonly<{ x: number; y: number }>

export const boxAround = ({ x, y }: Place, { width, height }: Size): Box => ({
  left: x - width / 2,
  right: x + width / 2,
  top: y - height / 2,
  bottom: y + height / 2,
})

/** All that a player has to see: the hero, and foes that are about to strike. */
export const mustBeSeen = ({ hero, rooms, at }: Run): Box[] => [
  boxAround({ x: hero.x, y: hero.y - HERO.height / 2 }, HERO),
  ...rooms[at].foes
    .filter(({ mood }) => mood === "windup")
    .map(({ kind, x, y }) => {
      const { width, height } = kindOf(kind)
      const tall = height + SIGN.height
      return boxAround(
        { x, y: y - tall / 2 },
        { width: Math.max(width, SIGN.width), height: tall },
      )
    }),
]

const sharedBy = (a: Box, b: Box) =>
  Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) *
  Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top))

const ASIDE = [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6]
const UP = [0, 1, 2, 3, 4, 5, 6, -1]
/** How much worse it is to cover something than to be further away. */
const COVERING = 40

/**
 * The place nearest to where something should be at which it covers nothing. If
 * there is none, the one at which it covers least. `seen` is the corner of the part
 * of the room that is seen.
 */
export const findPlace = (
  wanted: Place,
  size: Size,
  busy: readonly Box[],
  seen: Corner = { x: 0, y: 0, scale: 1 },
): Place => {
  let best = wanted
  let least = Infinity
  for (const up of UP) {
    for (const aside of ASIDE) {
      const x = wanted.x + aside * size.width * 0.5
      const y = wanted.y - up * size.height * 0.7
      const place = {
        x: Math.max(
          seen.x + EDGE + size.width / 2,
          Math.min(
            seen.x + STAGE_WIDTH / seen.scale - EDGE - size.width / 2,
            x,
          ),
        ),
        y: Math.max(
          seen.y + EDGE + size.height / 2,
          Math.min(
            seen.y + STAGE_HEIGHT / seen.scale - EDGE - size.height / 2,
            y,
          ),
        ),
      }
      const box = boxAround(place, size)
      const covered = busy.reduce((sum, other) => sum + sharedBy(box, other), 0)
      const far = Math.hypot(place.x - wanted.x, place.y - wanted.y)
      const cost = far + covered * COVERING
      if (cost < least) {
        least = cost
        best = place
      }
    }
  }
  return best
}
