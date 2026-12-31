import { type Cut, whole as uncut } from "./cuts"
import { scatter } from "./noise"
import { type Points, soften, type Spans, spansOf } from "./shapes"

/** A number for all of a shape, or for each pane by where its middle is. */
type Amount = number | ((x: number, y: number) => number)

export type Glass = Readonly<{
  colors: readonly string[]
  /** How bright it is once it is lit: 1 is a clear window. */
  light?: Amount
  /** How much of that is left while it is unlit. */
  unlit?: number
  cut?: Cut
  /** How wide the lead is around the shape, and between its panes. */
  lead?: number
  inner?: number
  /** Whether its outline goes softly through its points. */
  isSoft?: boolean
  /** From 0, as uneven as old glass, to 1, as even as enamel. */
  even?: number
  /** Whether it throws colored light into the room. */
  shines?: boolean
  /** It isn't there: what is behind the sheet is seen through it. */
  isHole?: boolean
}>

type Pane = {
  /** From 0 to 1. */
  color: readonly [number, number, number]
  light: number
  unlit: number
  shape: number
  lead: number
  inner: number
  even: number
  shines: boolean
  isHole: boolean
  /** The middle of it. */
  x: number
  y: number
  size: number
}

type Shape = Readonly<{
  spans: Spans
  glass: Glass
  /** What its cut and its light are asked with. */
  place: Place
}>

/** Where the shapes of a picture go, and what they are seen through. */
type Place = Readonly<{ x: number; y: number; scale: number; clip?: Spans }>

export type Cutter = (points: Points, glass: Glass) => void

const STAGE: Place = { x: 0, y: 0, scale: 1 }

const NOTHING: Pane = {
  color: [0, 0, 0],
  light: 0,
  unlit: 1,
  shape: 0,
  lead: 0,
  inner: 0,
  even: 1,
  shines: false,
  isHole: true,
  x: 0,
  y: 0,
  size: 1,
}

const readColor = (color: string) =>
  [1, 3, 5].map((from) => parseInt(color.slice(from, from + 2), 16) / 255)

/** How many panes there may be: their numbers are 14 bits long. */
export const MOST_PANES = 16384

/** A part of a sheet. */
export type Area = Readonly<{
  x: number
  y: number
  width: number
  height: number
}>

export type Panes = Readonly<{
  /** The number of the pane at each point. */
  ids: Uint16Array
  /** How many points there are across and down. */
  width: number
  height: number
  list: readonly Pane[]
  /** The number of each pane, by its shape and by its key in there. */
  known: ReadonlyMap<number, ReadonlyMap<number, number>>
}>

const intersect = (a: readonly number[], b: readonly number[]): number[] => {
  const found: number[] = []
  for (let i = 0; i < a.length; i += 2) {
    for (let j = 0; j < b.length; j += 2) {
      const from = Math.max(a[i], b[j])
      const to = Math.min(a[i + 1], b[j + 1])
      if (to > from) found.push(from, to)
    }
  }
  return found
}

/** Glass is laid on it shape by shape, each over those before. */
export const createSheet = (width: number, height: number) => {
  const shapes: Shape[] = []

  const cutterAt =
    (place: Place): Cutter =>
    (points, glass) => {
      const { x, y, scale } = place
      const placed = (glass.isSoft ? soften(points) : points).map(
        (value, i) => value * scale + (i % 2 ? y : x),
      )
      shapes.push({ spans: spansOf(placed), glass, place })
    }

  return {
    cut: cutterAt(STAGE),
    cutterAt,
    /** Lays any shape that is known only row by row. */
    lay: (spans: Spans, glass: Glass) =>
      shapes.push({ spans, glass, place: STAGE }),
    /**
     * Cuts it all into panes, with `fine` points to a pixel each way. A part of
     * it gets the same panes as the whole if that was cut before, roughly: what
     * is `whole` tells their numbers. What was too small to be found then has no
     * pane of its own.
     */
    cutPanes(
      fine: number,
      area: Area = { x: 0, y: 0, width, height },
      whole: Panes | null = null,
    ): Panes {
      const across = area.width * fine
      const down = area.height * fine
      const ids = new Uint16Array(across * down)
      const list: Pane[] = whole ? [...whole.list] : [{ ...NOTHING }]
      const known = new Map<number, Map<number, number>>()

      const addPane = (shape: Shape, number: number, key: number) => {
        const { colors, lead = 5, inner = 2.6, even = 0 } = shape.glass
        const { scale } = shape.place
        const color = readColor(
          colors[Math.floor(scatter(number, key) * colors.length)],
        )
        const tint = 0.86 + 0.28 * scatter(key, number + 5)
        const [red, green, blue] = color.map((value) => value * tint)
        return (
          list.push({
            ...NOTHING,
            color: [red, green, blue],
            unlit: shape.glass.unlit ?? 0.5,
            shape: number,
            // Lead is as thick in a small window: thinner, it would flicker.
            lead: lead * Math.max(0.75, scale),
            inner: inner * Math.max(0.8, scale),
            even,
            shines: shape.glass.shines ?? false,
            isHole: shape.glass.isHole ?? false,
            size: 0,
          }) - 1
        )
      }

      // From the front to the back, so that no point is worked out twice.
      for (let number = shapes.length; number > 0; number -= 1) {
        const shape = shapes[number - 1]
        const { spans, glass, place } = shape
        const { cut = uncut } = glass
        const top = Math.max(0, Math.floor((spans.top - area.y) * fine))
        const bottom = Math.min(down, Math.ceil((spans.bottom - area.y) * fine))
        if (top >= bottom) continue
        const panes = new Map<number, number>()
        const wanted = whole?.known.get(number)
        for (let row = top; row < bottom; row += 1) {
          const y = (row + 0.5) / fine + area.y
          const parts = place.clip
            ? intersect(spans.at(y), place.clip.at(y))
            : spans.at(y)
          const localY = (y - place.y) / place.scale
          for (let part = 0; part < parts.length; part += 2) {
            const from = Math.max(0, Math.round((parts[part] - area.x) * fine))
            const to = Math.min(
              across,
              Math.round((parts[part + 1] - area.x) * fine),
            )
            let key = NaN
            let id = 0
            for (let column = from; column < to; column += 1) {
              const i = row * across + column
              if (ids[i] !== 0) continue
              const x = (column + 0.5) / fine + area.x
              const now = cut((x - place.x) / place.scale, localY)
              if (now !== key) {
                key = now
                if (whole) id = wanted?.get(key) ?? 0
                else {
                  id = panes.get(key) ?? addPane(shape, number, key)
                  panes.set(key, id)
                }
              }
              ids[i] = id
              if (whole) continue
              const pane = list[id]
              pane.x += x
              pane.y += y
              pane.size += 1
            }
          }
        }
        if (whole) continue
        known.set(number, panes)
        const { light = 0.5 } = glass
        for (const id of panes.values()) {
          const pane = list[id]
          pane.x /= pane.size
          pane.y /= pane.size
          pane.light =
            typeof light === "number"
              ? light
              : light(
                  (pane.x - place.x) / place.scale,
                  (pane.y - place.y) / place.scale,
                )
        }
      }
      return {
        ids,
        width: across,
        height: down,
        list,
        known: whole?.known ?? known,
      }
    },
  }
}
export type Sheet = ReturnType<typeof createSheet>
