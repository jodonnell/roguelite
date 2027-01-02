import { clamp } from "@/src/sim/between"
import type { FoeGlass } from "./figure"
import { penOf, thighOf } from "./notarantulaGlass"

/*
 * Her six legs. They stand where they stand, whatever her body does over them: each finds
 * out by itself how it has to bend for that.
 */

type Parts = FoeGlass["parts"]
type Point = readonly [x: number, y: number]

/** The middle of her body, from the middle of her feet. All but her legs moves about it. */
export const MIDDLE = 90

/** Where each begins on her, where its knee is, and where it stands. */
const STANDS = {
  farA: { hip: [-16, -104], knee: [-92, -158], foot: [-126, -4] },
  farB: { hip: [18, -104], knee: [88, -156], foot: [112, -4] },
  farC: { hip: [22, -100], knee: [122, -154], foot: [164, -4] },
  nearA: { hip: [-18, -92], knee: [-118, -138], foot: [-162, 0] },
  nearB: { hip: [-10, -84], knee: [-62, -122], foot: [-76, 0] },
  nearC: { hip: [14, -84], knee: [72, -146], foot: [92, 0] },
} as const satisfies Record<string, Record<"hip" | "knee" | "foot", Point>>

export type LegName = keyof typeof STANDS
export const LEG_NAMES = Object.keys(STANDS) as LegName[]
export const footOf = (name: LegName): Point => STANDS[name].foot

const farOf = ([a, b]: Point, [x, y]: Point) => Math.hypot(x - a, y - b)
const LONG = Object.fromEntries(
  LEG_NAMES.map((name) => {
    const { hip, knee, foot } = STANDS[name]
    return [name, { thigh: farOf(hip, knee), pen: farOf(knee, foot) }]
  }),
) as Record<LegName, { thigh: number; pen: number }>

/** The two that she has ahead of her, and strikes with, are as bright as the near ones. */
const isBright = (name: LegName) => name.startsWith("near") || name === "farC"

export const legsIn = (isNear: boolean): Parts =>
  Object.fromEntries(
    LEG_NAMES.filter((name) => name.startsWith("near") === isNear).flatMap(
      (name) => {
        const [x, y] = STANDS[name].hip
        const { thigh, pen } = LONG[name]
        return [
          [
            `${name}Hip`,
            {
              isLost: true,
              on: "body",
              at: [x, y + MIDDLE],
              points: 0,
              glass: thighOf(thigh, isBright(name)),
            },
          ],
          [
            `${name}Pen`,
            {
              isLost: true,
              on: `${name}Hip`,
              at: [thigh, 0],
              points: 0,
              glass: penOf(pen, isBright(name)),
            },
          ],
        ] as const
      },
    ),
  )
/** Where on its pen the nib of a leg is. */
export const nibOf = (name: LegName): Point => [LONG[name].pen, 0]

type Body = Readonly<{ x: number; y: number; turn: number }>
const MOST_STRETCH = 1.45
/** As her knees go over to the other side, the nib rather misses its place for a moment. */
const SHORTEST = 0.85

/** How a leg is bent, so that it reaches this place, with her body like that. */
export const reachFor = (
  name: LegName,
  body: Body,
  [x, y]: Point,
  knees = 1,
) => {
  const { hip } = STANDS[name]
  const { thigh, pen } = LONG[name]
  const [c, s] = [Math.cos(body.turn), Math.sin(body.turn)]
  const [fromX, fromY] = [x - body.x, y - (body.y - MIDDLE)]
  const right = fromX * c + fromY * s - hip[0]
  const down = fromY * c - fromX * s - (hip[1] + MIDDLE)
  const far = Math.max(Math.abs(thigh - pen) + 4, Math.hypot(right, down))
  const way = Math.atan2(down, right)
  const stretched = clamp((far - thigh) / pen, 1, MOST_STRETCH)
  const long = pen * stretched
  const at = Math.min(far, thigh + long - 0.01)
  const bend = Math.acos(
    clamp((thigh ** 2 + at ** 2 - long ** 2) / (2 * thigh * at), -1, 1),
  )
  // Her knees are on the outside, also where she holds on to something over her.
  const side = name.endsWith("A") || name === "nearB" ? 1 : -1
  const hipTurn = way + side * bend * knees
  const kneeX = Math.cos(hipTurn) * thigh
  const kneeY = Math.sin(hipTurn) * thigh
  const foot = Math.atan2(
    Math.sin(way) * at - kneeY,
    Math.cos(way) * at - kneeX,
  )
  const longNow = Math.hypot(
    Math.cos(way) * at - kneeX,
    Math.sin(way) * at - kneeY,
  )
  return {
    [`${name}Hip`]: { turn: hipTurn },
    [`${name}Pen`]: {
      turn: foot - hipTurn,
      wide: Math.max(SHORTEST, longNow / pen) - 1,
    },
  }
}
