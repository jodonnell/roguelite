import { type MoodName, moods } from "@/src/draw/moods"
import type { Mood } from "@/src/draw/moods/mood"
import type { Box } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import type { Side } from "@/src/sim/rooms/template"
import { fan, strips } from "./cuts"
import { box, limb } from "./shapes"
import type { Cutter } from "./sheet"

/*
 * Every way out looks alike, wherever it is: pale arrows point through it into the
 * light of the room beyond, and a lantern of the same light hangs or stands at its
 * side. No window or picture has such arrows. `exits.ts` lets the light fall out. If it is shut there are boards with
 * bars, and the lanterns are out.
 */

export type Way = Readonly<{
  side: Side
  box: Box
  /** The part of the castle that lies beyond. */
  to: MoodName
  isShut: boolean
  /** So high is the great door of a lord beside it, which nothing is to hide. */
  greatHeight?: number
}>

type Place = Readonly<{ x: number; y: number }>

/** So far a lantern is from the opening, and so high it stands on a floor. */
const ASIDE = 30
const POST = 104
/** How far from the edge of the stone a lantern beside a door hangs. */
const BRACKET = 34

/** Where the lanterns of a way out are: the middle of their glass. */
export const lanternsOf = ({ side, box: at }: Way): Place[] => {
  const { left, right, top, bottom } = at
  if (side === "left") return [{ x: right + BRACKET, y: top + 6 }]
  if (side === "right") return [{ x: left - BRACKET, y: top + 6 }]
  // Over a door in the floor lie platforms, as high as the floor.
  const y = side === "top" ? bottom + 56 : top - CELL - POST
  return [left - ASIDE, right + ASIDE].map((x) => ({ x, y }))
}

const cutLantern = (
  cut: Cutter,
  mood: Mood,
  { x, y }: Place,
  isShut: boolean,
) => {
  const iron = { colors: mood.prop, light: 0.42, unlit: 0.7, lead: 4 }
  cut([x - 13, y - 17, x + 13, y - 17, x + 6, y - 29, x - 6, y - 29], iron)
  cut([x - 13, y - 17, x + 13, y - 17, x + 9, y + 17, x - 9, y + 17], {
    colors: isShut ? mood.deep : ["#f4f0dc"],
    light: isShut ? 0.4 : 0.92,
    unlit: 0.92,
    lead: 4.5,
  })
  cut(box(x - 11, y + 17, 22, 7), iron)
}

const cutLanterns = (cut: Cutter, mood: Mood, way: Way) => {
  const { side, box: at, isShut } = way
  const iron = { colors: mood.prop, light: 0.4, unlit: 0.7, lead: 4 }
  for (const lantern of lanternsOf(way)) {
    const { x, y } = lantern
    if (side === "top") cut(limb([x, at.bottom - 4, x, y - 26], [3]), iron)
    else if (side === "bottom") {
      const foot = at.top - CELL
      cut(limb([x, y + 20, x, foot], [4.5]), iron)
      cut(
        [x - 14, foot, x - 7, foot - 13, x + 7, foot - 13, x + 14, foot],
        iron,
      )
    } else {
      const wall = side === "left" ? at.right : at.left
      cut(limb([wall, y - 48, x, y - 42, x, y - 26], [4, 3.4, 3]), iron)
    }
    cutLantern(cut, mood, lantern, isShut)
  }
}

/** So much of one color goes into another. */
export const mixed = (from: string, to: string, part: number) => {
  const partOf = (color: string, at: number) =>
    parseInt(color.slice(at, at + 2), 16)
  const parts = [1, 3, 5].map((at) =>
    Math.round(partOf(from, at) + (partOf(to, at) - partOf(from, at)) * part)
      .toString(16)
      .padStart(2, "0"),
  )
  return `#${parts.join("")}`
}

/** Places in an opening, from how far in they are and how far from its middle. */
const placesIn = ({ side, box: at }: Way) => {
  const middle = { x: (at.left + at.right) / 2, y: (at.top + at.bottom) / 2 }
  return (points: readonly (readonly [number, number])[]) =>
    points.flatMap(([inside, aside]) => {
      if (side === "left") return [at.left + inside, middle.y + aside]
      if (side === "right") return [at.right - inside, middle.y + aside]
      if (side === "top") return [middle.x + aside, at.top + inside]
      return [middle.x + aside, at.bottom - inside]
    })
}

/** An arrow without a shaft that points outside. All ways out have some. */
export const chevron = (
  from: number,
  half: number,
  deep: number,
  thick: number,
): readonly (readonly [number, number])[] => [
  [from, 0],
  [from + deep, half],
  [from + deep + thick, half],
  [from + thick, 0],
  [from + deep + thick, -half],
  [from + deep, -half],
]

const ARROW = { half: 66, deep: 24, thick: 15, apart: 29 }

const cutOpening = (cut: Cutter, way: Way) => {
  const { side, box: at, to } = way
  const { left, right, top, bottom } = at
  const isAside = side === "left" || side === "right"
  // One looks to where the way leads, at the outer edge.
  const eye = {
    x: side === "left" ? left : side === "right" ? right : (left + right) / 2,
    y: side === "top" ? top : side === "bottom" ? bottom : (top + bottom) / 2,
  }
  const beyond = moods[to]
  const reach = Math.max(right - left, bottom - top) * 0.62
  cut(box(left, top, right - left, bottom - top), {
    colors: beyond.way,
    light: (x, y) => 0.74 - 0.3 * (Math.hypot(x - eye.x, y - eye.y) / reach),
    unlit: 0.86,
    cut: fan(eye.x, eye.y, 14),
    lead: 4,
    inner: 1.4,
  })
  const deep = isAside ? right - left : bottom - top
  const places = placesIn(way)
  const { half, deep: bend, thick, apart } = ARROW
  for (let from = 4; from + thick < deep; from += apart) {
    cut(places(chevron(from, half, bend, thick)), {
      colors: beyond.way.map((color) => mixed(color, "#fffbe8", 0.72)),
      light: 1.16,
      unlit: 0.88,
      cut: isAside ? strips(Math.PI / 2, 66) : strips(0, 66),
      lead: 4.5,
      inner: 1.6,
      even: 0.5,
    })
  }
}

const cutBoards = (cut: Cutter, mood: Mood, { side, box: at }: Way) => {
  const { left, right, top, bottom } = at
  const isAside = side === "left" || side === "right"
  cut(box(left, top, right - left, bottom - top), {
    colors: mood.prop,
    light: 0.5,
    unlit: 0.75,
    cut: strips(isAside ? 0 : Math.PI / 2, 21),
    lead: 6,
    inner: 4,
  })
  const iron = { colors: mood.rim, light: 0.6, unlit: 0.8, lead: 4.5 }
  for (const part of [0.22, 0.78]) {
    const x = left + (right - left) * part
    const y = top + (bottom - top) * part
    cut(
      isAside
        ? box(left, y - 7, right - left, 14)
        : box(x - 7, top, 14, bottom - top),
      iron,
    )
  }
}

/** Dressed stones around the opening, on the wall that it is in. */
const cutFrame = (cut: Cutter, mood: Mood, { side, box: at }: Way) => {
  const { left, right, top, bottom } = at
  const stone = {
    colors: mood.rim,
    light: 0.78,
    unlit: 0.84,
    lead: 5,
    inner: 3,
  }
  if (side === "left" || side === "right") {
    const from = side === "left" ? left : left - 12
    cut(box(from, top - 26, right - left + 12, 26), {
      ...stone,
      cut: strips(0, 27),
    })
    return
  }
  for (const x of [left - 22, right]) {
    cut(box(x, top + (side === "bottom" ? 20 : 0), 22, bottom - top), {
      ...stone,
      cut: strips(Math.PI / 2, 30),
    })
  }
}

export const cutWays = (cut: Cutter, mood: Mood, ways: readonly Way[]) => {
  for (const way of ways) {
    if (way.isShut) cutBoards(cut, mood, way)
    else cutOpening(cut, way)
    cutFrame(cut, mood, way)
    cutLanterns(cut, mood, way)
  }
}
