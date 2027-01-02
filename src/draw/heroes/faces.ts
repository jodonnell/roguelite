import type { Glass, Shape } from "../glass/paintPart"
import type { Mood } from "./moves"

export const NIGHT = "#1a1030"
/** No white: eyes are small lamps. */
const LAMP = "#ffd368"

export const oval = (
  x: number,
  y: number,
  across: number,
  down = across,
): number[] =>
  Array.from({ length: 8 }, (_, i) => (i / 8) * Math.PI * 2).flatMap((turn) => [
    x + Math.cos(turn) * across,
    y + Math.sin(turn) * down,
  ])

/** Something small and dark: a mouth, or a brow. */
const line = (points: readonly number[], color = NIGHT): Shape => ({
  points,
  colors: [color],
  isSharp: true,
  light: 0.4,
  outer: 2,
})

type Eyes = Readonly<{
  /** How far each is from the middle, and how large it is. */
  apart: number
  across: number
  down: number
  /** What they are pressed shut with. */
  shut?: string
}>

/**
 * Two eyes with a pupil each, that look ahead. Heroes have lamps for eyes instead,
 * from `lampEye`. The folk on `claude/folk` still look out of these.
 *
 * @public
 */
export const eyesOf = ({
  apart,
  across,
  down,
  shut = NIGHT,
}: Eyes): Readonly<Record<Mood, Glass>> => {
  const pupil = (x: number, y: number): Shape => ({
    points: oval(x + across * 0.3, y, across * 0.34, down * 0.36),
    colors: [NIGHT],
    light: 0.3,
    outer: 1.5,
  })
  const lamp = (points: readonly number[], isSharp = false): Shape => ({
    points,
    colors: [LAMP],
    isSharp,
    light: 1.5,
    outer: 3,
  })
  const [far, near] = [-apart, apart]
  const top = -down
  return {
    calm: [far, near].flatMap((x) => [
      lamp(oval(x, 0, across, down)),
      pupil(x, 0),
    ]),
    // The lids are heavy, and the brows go up in the middle.
    tired: [far, near].flatMap((x) => {
      const out = x < 0 ? -1 : 1
      return [
        lamp(
          [
            x - across * out,
            top * 0.35,
            x + across * out,
            down * 0.15,
            x + across * 0.75 * out,
            down * 0.8,
            x - across * 0.75 * out,
            down * 0.8,
          ],
          true,
        ),
        pupil(x - across * 0.1, down * 0.35),
      ]
    }),
    // The brows are down towards the nose.
    fierce: [
      lamp(
        [
          far - across,
          top,
          far + across,
          top * 0.2,
          far + across * 0.8,
          down * 0.8,
          far - across * 0.7,
          down * 0.8,
        ],
        true,
      ),
      lamp(
        [
          near + across,
          top,
          near - across,
          top * 0.2,
          near - across * 0.8,
          down * 0.8,
          near + across * 0.7,
          down * 0.8,
        ],
        true,
      ),
      pupil(far, down * 0.15),
      pupil(near, down * 0.15),
    ],
    hurt: [far, near].map((x) => {
      const way = x < 0 ? 1 : -1
      const [wide, high] = [across * way, down * 0.8]
      return {
        ...line(
          [
            x - wide,
            -high,
            x + wide,
            0,
            x - wide,
            high,
            x - wide * 0.8,
            high * 0.3,
            x,
            0,
            x - wide * 0.8,
            -high * 0.3,
          ],
          shut,
        ),
        light: shut === NIGHT ? 0.4 : 1.4,
      }
    }),
  }
}

/** An eye that is pressed up into an arch by a smile: what is left of the lamp. */
export const gladEye = (
  x: number,
  y: number,
  size: number,
  color: string,
  high: string,
): Shape => ({
  points: [
    -1.3, 0.6, -0.95, -0.45, 0, -1, 0.95, -0.45, 1.3, 0.6, 0.6, 0.12, 0, -0.1,
    -0.6, 0.12,
  ].map((value, i) => (i % 2 ? y : x) + value * size),
  colors: [color],
  light: 1.75,
  outer: 2,
  painted: { deep: color, high, relief: 0.5 },
})
