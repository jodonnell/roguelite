/*
 * Turns any color into one of a kitchen: what is warm goes to copper and brick, what is
 * cold to verdigris, and each stays as light as it was.
 */

const COPPER = 24
const VERDIGRIS = 163

const toHsl = (color: string) => {
  const [r, g, b] = [1, 3, 5].map(
    (from) => parseInt(color.slice(from, from + 2), 16) / 255,
  )
  const most = Math.max(r, g, b)
  const least = Math.min(r, g, b)
  const light = (most + least) / 2
  const apart = most - least
  if (apart === 0) return { hue: COPPER, vivid: 0, light }
  const vivid = apart / (1 - Math.abs(2 * light - 1))
  const turn =
    most === r
      ? ((g - b) / apart + 6) % 6
      : most === g
        ? (b - r) / apart + 2
        : (r - g) / apart + 4
  return { hue: turn * 60, vivid, light }
}

const fromHsl = (hue: number, vivid: number, light: number) => {
  const reach = vivid * Math.min(light, 1 - light)
  return `#${[0, 8, 4]
    .map((n) => {
      const k = (n + hue / 30) % 12
      const value = light - reach * Math.max(-1, Math.min(k - 3, 9 - k, 1))
      return Math.round(value * 255)
        .toString(16)
        .padStart(2, "0")
    })
    .join("")}`
}

const known = new Map<string, string>()

/** What is cold goes to copper too, unless it `mayBeCold`. */
export const warmed = (color: string, mayBeCold: boolean): string => {
  const key = `${color} ${mayBeCold}`
  const last = known.get(key)
  if (last) return last
  const { hue, vivid, light } = toHsl(color)
  const isCold = mayBeCold && hue > 75 && hue < 255
  const found = isCold
    ? fromHsl(VERDIGRIS, Math.min(0.34, vivid * 0.5), light * 0.92)
    : // From wine over copper to honey
      fromHsl(
        hue > 75 ? 18 : COPPER + (hue - COPPER) * 0.5,
        Math.max(0.3, Math.min(0.85, vivid)),
        light,
      )
  known.set(key, found)
  return found
}
