/*
 * Where things are in the front hall, in pixels of the room. Its painter and what is
 * drawn over that share them, so it has nothing but numbers in it.
 */

const FLOOR = 960
/** The doorway: its middle, how wide it is, and where its round top begins. */
export const DOOR = { x: 440, foot: FLOOR, wide: 416, spring: 512 }

/** The window over the door has a pane for each part of the castle. */
export const FAN = { x: DOOR.x, y: 500, inner: 70, outer: 208, panes: 5 }

/** The outline of one of its panes, from the left to the right. */
export const fanPane = (i: number, shrink = 0): number[] => {
  const { x, y, inner, outer, panes } = FAN
  const from = Math.PI * (1 + i / panes) + shrink / outer
  const to = Math.PI * (1 + (i + 1) / panes) - shrink / outer
  const ARC = 6
  const along = (r: number, a: number, b: number) =>
    Array.from({ length: ARC + 1 }, (_, k) => {
      const turn = a + ((b - a) * k) / ARC
      return [x + Math.cos(turn) * r, y + Math.sin(turn) * r]
    }).flat()
  return [
    ...along(outer - shrink, from, to),
    ...along(inner + shrink, to, from),
  ]
}

/** Two rails with hooks, the lower one first. */
export const RAILS = [648, 476] as const
export const HOOKS = { from: 968, apart: 80, count: 8 }

/** The shelf with the money jar: its middle and its upper edge. */
export const SHELF = { x: 852, y: 696 }

/** Where the castle begins. */
export const BEYOND = { x: 1716, wide: 250, high: 520 }
