import type { Color } from "./paint"

/*
 * In a fight, a room sinks into a haze of its own color, and dark is only what lies right
 * behind whoever fights: both are made here from the color that the room has as a whole.
 */

/**
 * How a room sinks into it: see `held` in `scene.ts`, and `scripts/solid/room.ts`, which
 * paints the same without a browser. `deeper` is how much more color the glass gets, `sunk`
 * how far all of it goes toward the haze. Stone stays darker than the air by `stone`, and
 * what one stands on gets so much brighter by `lips`, so that both are seen in it.
 * `darker` is the light that goes for each part that a room holds back further than is usual.
 */
export const HELD = {
  deeper: 1.3,
  sunk: 0.45,
  stone: 0.7,
  lips: 0.2,
  darker: 1.6,
}
/** How light the haze is: a little lighter in a room that is light itself. */
const HAZE = { light: 0.16, more: 0.1 }
/** Walls out of doors are dark before the sky, also once the room is won. */
const OUTSIDE = 0.12
/** How light the dark is behind whoever fights. Out of doors it is green, which looks lighter. */
const DARK = { inside: 0.04, outside: 0.028 }
/** How much more color both have than the room. */
const DEEPER = 1.6
/** No room is darker than this, so nothing is divided by 0. */
const LEAST = 0.01

/** The color of a room as a whole, and whether it is that of its sky. */
export type Haze = Readonly<{ color: Color; isOutside: boolean }>

/** How much light the eye sees in a color. */
const grayOf = ([red, green, blue]: Color) =>
  red * 0.3 + green * 0.55 + blue * 0.15
/** The same color, deeper, and as light as this. */
const deepOf = (color: Color, light: number) => {
  const gray = Math.max(LEAST, grayOf(color))
  return color.map(
    (part) => (Math.max(0, gray + (part - gray) * DEEPER) / gray) * light,
  )
}

/** Red, green and blue of the haze in a room of this color, and how light it is. */
export const hazeOf = ({ color, isOutside }: Haze) => {
  const light = isOutside ? OUTSIDE : HAZE.light + HAZE.more * grayOf(color)
  return [...deepOf(color, light), light]
}
/** The darkest that there is in such a room. */
export const darkOf = ({ color, isOutside }: Haze) =>
  deepOf(color, isOutside ? DARK.outside : DARK.inside)
