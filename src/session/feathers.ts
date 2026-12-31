import { type UpgradeName, upgrades } from "@/src/sim/upgrades"

/*
 * Where the upgrades are on their page: each is a feather in the tail of a great
 * hen, spread out behind her. In the stage's pixels.
 */

type Place = Readonly<{ x: number; y: number }>

/** The hen stands here, and all feathers point away from it. */
export const TAIL: Place = { x: 700, y: 742 }

/** Feathers are counted from the left, and from the inside to the outside. */
const ROWS = [
  { count: 6, far: 262 },
  { count: 10, far: 415 },
  { count: 14, far: 572 },
]
/** How far the tail opens. More than half a circle, so that it hangs a little. */
const SPREAD = (208 / 180) * Math.PI

/** There are so many feathers in the tail. */
export const FEATHERS = 30

/** Where the eye of a feather is, and which way it points. */
export const placeOfFeather = (
  feather: number,
): Place & Readonly<{ angle: number }> => {
  let at = feather
  let row = 0
  while (at >= ROWS[row].count) {
    at -= ROWS[row].count
    row += 1
  }
  const { count, far } = ROWS[row]
  const angle = -Math.PI / 2 + SPREAD * (at / (count - 1) - 0.5)
  return {
    x: TAIL.x + Math.cos(angle) * far,
    y: TAIL.y + Math.sin(angle) * far,
    angle,
  }
}

const names = Object.keys(upgrades) as UpgradeName[]
export const featherOf = (name: UpgradeName) => names.indexOf(name)

/** The way into the castle, beside the window. */
export const GO_PLACE: Place = { x: 1640, y: 944 }

/** The nearest place this way, or the same if there is none. */
export const nextPlace = <Name>(
  places: ReadonlyMap<Name, Place>,
  from: Name,
  right: number,
  down: number,
): Name => {
  const start = places.get(from)
  if (!start) return from
  let best = { to: from, far: Infinity }
  for (const [to, place] of places) {
    const x = place.x - start.x
    const y = place.y - start.y
    const along = x * right + y * down
    const aside = Math.abs(x * down) + Math.abs(y * right)
    // Straight on is better than nearer, but aside.
    const far = along + 2 * aside
    if (to !== from && along > 1 && far < best.far) best = { to, far }
  }
  return best.to
}
