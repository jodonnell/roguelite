import type { Points } from "./shapes"
import type { Cutter, Glass } from "./sheet"

/*
 * What is only there to be seen steps back behind what can be stood on or bumped into:
 * it is duller and darker, most of all while the room is lost, and its lead is thinner.
 */

/** How thick its lead still is. */
const THINNER = 0.6
/** How much of its color goes, and how much of its light stays. */
const THING = { duller: 0.28, darker: 0.84, darkerWhileLost: 0.78 }
/** Windows shine into the room once it is won: so they keep more of it. */
const SHINING = { duller: 0.15, darker: 0.95, darkerWhileLost: 0.8 }
/**
 * So does the wall behind it all, which gives a room its color, and which the ground is
 * seen against. It is known by its size, in square pixels.
 */
const WALL = { duller: 0.1, darker: 0.92, darkerWhileLost: 0.98 }
const LEAST_WALL = 6e5

const PLAIN_LEAD = 5
const PLAIN_INNER = 2.6
const PLAIN_UNLIT = 0.5

/** The same color with less in it. */
export const dull = (color: string, part: number) => {
  const [red, green, blue] = [1, 3, 5].map((from) =>
    parseInt(color.slice(from, from + 2), 16),
  )
  const gray = red * 0.3 + green * 0.55 + blue * 0.15
  // The gray is a cold one, as things far off are.
  const toward = [gray * 0.86, gray * 0.92, gray * 1.18]
  return `#${[red, green, blue]
    .map((value, i) =>
      Math.min(255, Math.round(value + (toward[i] - value) * part))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`
}

const areaOf = (points: Points) => {
  const reach = (at: 0 | 1) => {
    const along = points.filter((_, i) => i % 2 === at)
    return Math.max(...along) - Math.min(...along)
  }
  return reach(0) * reach(1)
}

/**
 * How bright it is at most while the room is lost, from 0 to 255: hardly more than the
 * wall. What lies level and is wide enough to land on is no brighter than that, and a
 * window with such an edge is darker than others: it is the largest bright thing there.
 */
const MOST_SEEN = { thing: 42, level: 25, shining: 62, sill: 42 }
/** In pixels */
const LEAST_LANDING = 84

/** Whether its upper edge is a level line that one would try to land on. */
const isLevel = (points: Points) => {
  const top = Math.min(...points.filter((_, i) => i % 2 === 1))
  const ends = points.filter((_, i) => i % 2 === 0 && points[i + 1] < top + 7)
  return Math.max(...ends) - Math.min(...ends) >= LEAST_LANDING
}

/** How bright glass of these colors is once it is lit: see `shade.ts`. */
const brightnessOf = (colors: readonly string[], light: number) => {
  const sum = colors.reduce((all, color) => {
    const [red, green, blue] = [1, 3, 5].map((from) =>
      parseInt(color.slice(from, from + 2), 16),
    )
    return all + red * 0.3 + green * 0.55 + blue * 0.15
  }, 0)
  return 255 * (1 - Math.exp((-sum / colors.length / 255) * light * 1.42))
}

const middleOf = (points: Points) => {
  const along = (at: 0 | 1) => {
    const all = points.filter((_, i) => i % 2 === at)
    return (Math.min(...all) + Math.max(...all)) / 2
  }
  return [along(0), along(1)] as const
}

const recede = (points: Points, glass: Glass): Glass => {
  const { colors, light = 0.5, unlit = PLAIN_UNLIT, shines } = glass
  const { duller, darker, darkerWhileLost } = shines
    ? SHINING
    : areaOf(points) > LEAST_WALL
      ? WALL
      : THING
  const middle = typeof light === "number" ? light : light(...middleOf(points))
  const [level, other] = shines
    ? [MOST_SEEN.sill, MOST_SEEN.shining]
    : [MOST_SEEN.level, MOST_SEEN.thing]
  const most = isLevel(points) ? level : other
  return {
    ...glass,
    colors: colors.map((color) => dull(color, duller)),
    light:
      typeof light === "number"
        ? light * darker
        : (x, y) => light(x, y) * darker,
    unlit: Math.min(
      unlit * darkerWhileLost,
      most / brightnessOf(colors, middle * darker),
    ),
    lead: (glass.lead ?? PLAIN_LEAD) * THINNER,
    inner: (glass.inner ?? PLAIN_INNER) * THINNER,
  }
}

/** Cuts the same shapes, as things that nobody can stand on or run into. */
export const receding =
  (cut: Cutter): Cutter =>
  (points, glass) =>
    cut(points, recede(points, glass))

/** Solid things are no darker than this, and keep so much of it while the room is lost. */
const LIFTED = 1.3
const LIFTED_TO = 0.64
const LIFTED_UNLIT = 0.88

/** Cuts the same shapes, as things that stand before all others. */
export const lifting =
  (cut: Cutter): Cutter =>
  (points, glass) => {
    const { light = 0.5, unlit = PLAIN_UNLIT, shines } = glass
    if (shines) return cut(points, glass)
    const lift = (value: number) =>
      Math.max(value, Math.min(LIFTED_TO, value * LIFTED))
    cut(points, {
      ...glass,
      light:
        typeof light === "number" ? lift(light) : (x, y) => lift(light(x, y)),
      unlit: Math.max(unlit, LIFTED_UNLIT),
    })
  }
