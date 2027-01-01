/*
 * From where the hen is looked at: from near while her tail is small, and from
 * farther away as it grows. Once it doesn't fit any more, the page goes along with
 * what is chosen.
 */

import { TAIL } from "@/src/session/feathers"

type Place = Readonly<{ x: number; y: number }>
type View = Readonly<{ x: number; y: number; zoom: number }>

/** The window, which is round at its top. */
export const WINDOW = { x: 700, foot: 1034, width: 1332, height: 1004 } as const
const RADIUS = WINDOW.width / 2
/** The middle of its round part. */
const SPRING = WINDOW.foot - WINDOW.height + RADIUS

/** Letters can still be read from the one, and glass isn't coarse from the other. */
const FARTHEST = 0.74
const NEAREST = 1.12
/** So much room there is around a feather's eye, for its ring and its price. */
const ROOM = { aside: 92, up: 100, down: 122 }
/** So much of that is the ring and the price themselves. */
const TIGHT = { aside: 70, up: 88, down: 99 }
/** What is chosen is at least so far within the window, if there is more beyond. */
const MARGIN = 215

/** Whether a feather at this place on the page can be seen whole. */
const isWithin = ({ x, y }: Place, zoom: number, room = ROOM) => {
  const aside = Math.abs(x - WINDOW.x) + room.aside * zoom
  if (aside > RADIUS || y + room.down * zoom > WINDOW.foot) return false
  const over = SPRING - (y - room.up * zoom * 0.8)
  return over <= 0 || Math.hypot(aside, over) <= RADIUS
}

export const onPage = ({ x, y }: Place, view: View): Place => ({
  x: WINDOW.x + (x - view.x) * view.zoom,
  y: SPRING + (y - view.y) * view.zoom,
})

/** Whether all of this feather is in the window, with its ring and its price. */
export const isSeenWhole = (place: Place, view: View, size = 1) =>
  isWithin(onPage(place, view), view.zoom * size, TIGHT)

/** Where the frame is on the way to what lies beyond it, this far inside. */
export const atFrame = (place: Place, view: View, inside: number): Place => {
  const { x, y } = onPage(place, view)
  const far = RADIUS - inside
  const aside = x - WINDOW.x
  const over = Math.min(0, y - SPRING)
  const long = Math.hypot(aside, over)
  const part = long > far ? far / long : 1
  return {
    x: WINDOW.x + aside * part,
    y: over < 0 ? SPRING + over * part : Math.min(WINDOW.foot - inside, y),
  }
}

const middleOf = (values: readonly number[]) =>
  (Math.min(...values) + Math.max(...values)) / 2

/** From where all of these are seen, or null if they are too far apart. */
export const viewOfAll = (places: readonly Place[]): View | null => {
  const x = middleOf(places.map((place) => place.x))
  const lowest = Math.max(...places.map((place) => place.y))
  for (let zoom = NEAREST; zoom >= FARTHEST; zoom -= 0.02) {
    // The lowest stands at the foot of the window, as the top gets narrow.
    const foot = WINDOW.foot - ROOM.down * zoom - 8
    const view = { x, y: lowest - (foot - SPRING) / zoom, zoom }
    if (places.every((place) => isWithin(onPage(place, view), zoom))) {
      return view
    }
  }
  return null
}

/** The hen in the middle, with her chicks at her feet: as much of her as there is room for. */
const viewOfHen = (places: readonly Place[]): View => {
  const zoom = FARTHEST
  const lowest = Math.max(...places.map((place) => place.y))
  const foot = WINDOW.foot - ROOM.down * zoom - 8
  return { x: TAIL.x, y: lowest - (foot - SPRING) / zoom, zoom }
}

/** Moves as little as it can to have a place well within the window. */
const follow = (view: View, place: Place): View => {
  const { zoom } = view
  const at = onPage(place, view)
  const to = {
    x: Math.max(
      WINDOW.x - RADIUS + MARGIN,
      Math.min(WINDOW.x + RADIUS - MARGIN, at.x),
    ),
    y: Math.min(WINDOW.foot - MARGIN * 0.8, at.y),
  }
  const over = SPRING - to.y
  const far = Math.hypot(to.x - WINDOW.x, over)
  const most = RADIUS - MARGIN * 0.8
  if (over > 0 && far > most) {
    to.x = WINDOW.x + ((to.x - WINDOW.x) * most) / far
    to.y = SPRING - (over * most) / far
  }
  return {
    zoom,
    x: view.x + (at.x - to.x) / zoom,
    y: view.y + (at.y - to.y) / zoom,
  }
}

const SPEED = 5.5

export const createHenCamera = () => {
  let now: View | null = null
  return {
    now: (): View => now ?? { x: WINDOW.x, y: SPRING, zoom: 1 },
    /** Begins anew at once where it should be. */
    reset() {
      now = null
    },
    /** Looks at all if it can, and else at this one, or at these if there are more. */
    step(
      seconds: number,
      all: readonly Place[],
      chosen: Place,
      shown: readonly Place[] = [],
    ) {
      const before = now ?? viewOfHen(all)
      const middle = {
        x: middleOf([...shown, chosen].map(({ x }) => x)),
        y: middleOf([...shown, chosen].map(({ y }) => y)),
      }
      const to =
        viewOfAll(all) ??
        // It never strays from the hen farther than it has to, so that she is seen.
        follow(viewOfHen(all), shown.length > 0 ? middle : chosen)
      const part = now ? 1 - Math.exp(-seconds * SPEED) : 1
      now = {
        x: before.x + (to.x - before.x) * part,
        y: before.y + (to.y - before.y) * part,
        zoom: before.zoom + (to.zoom - before.zoom) * part,
      }
    },
  }
}
