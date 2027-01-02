import type { Color } from "./paint"

/*
 * In a fight, a room sinks into a haze of its own color, and dark is only what lies right
 * behind whoever fights: both are made here from the color that the room has as a whole.
 */

/** How light the haze is: a little lighter in a room that is light itself. */
const HAZE = { light: 0.15, more: 0.15 }
/** How light the dark is behind whoever fights. */
const DARK = 0.04
/** How much more color both have than the room. */
const DEEPER = 1.6
/** No room is darker than this, so nothing is divided by 0. */
const LEAST = 0.01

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
export const hazeOf = (color: Color) => {
  const light = HAZE.light + HAZE.more * grayOf(color)
  return [...deepOf(color, light), light]
}
/** The darkest that there is in such a room. */
export const darkOf = (color: Color) => deepOf(color, DARK)
