import type { Mood } from "@/src/draw/moods/mood"
import { CELL } from "@/src/sim/grid"
import type { Cells } from "./cells"
import { type Cut, fan, strips } from "./cuts"
import { mixed } from "./doors"
import { dull } from "./recede"
import { scatter } from "./noise"
import { ellipse, limb, type Points, type Spans } from "./shapes"
import type { Cutter, Glass, Sheet } from "./sheet"
import type { Picture } from "./windows/picture"
import { stoneOf } from "./slants"

/*
 * Under the Roof, as it is in every one of its rooms: nothing of it is of stone. The far
 * wall is cloth that hangs in swags from the ridge, and the evening sun is behind it.
 * What holds is quilted, dark and teal against that light, and sewn instead of leaded.
 */

/** Which part of the castle that is. */
const ATTIC = 2
/** The halls of its lords have no part to lean to, but are up here all the same. */
const HALLS: readonly string[] = ["dryingLoft", "topDrawer"]
export const isAttic = (
  home: number | undefined,
  name: string | undefined,
): boolean => home === ATTIC || (name !== undefined && HALLS.includes(name))

type Hue = readonly [hue: number, strength: number, light: number]
const hueOf = (color: string): Hue => {
  const [red, green, blue] = [1, 3, 5].map(
    (from) => parseInt(color.slice(from, from + 2), 16) / 255,
  )
  const most = Math.max(red, green, blue)
  const wide = most - Math.min(red, green, blue)
  const light = most - wide / 2
  if (wide === 0) return [0, 0, light]
  const sixth =
    most === red
      ? ((green - blue) / wide + 6) % 6
      : most === green
        ? (blue - red) / wide + 2
        : (red - green) / wide + 4
  return [sixth * 60, wide / (1 - Math.abs(2 * light - 1)), light]
}
const colorOf = ([hue, strength, light]: Hue) => {
  const part = (at: number) => {
    const k = (at + hue / 30) % 12
    const wide = strength * Math.min(light, 1 - light)
    const value = light - wide * Math.max(-1, Math.min(k - 3, 9 - k, 1))
    return Math.round(value * 255)
      .toString(16)
      .padStart(2, "0")
  }
  return `#${part(0)}${part(8)}${part(4)}`
}

const TEAL = 182
const ROSE = 346
const AMBER = 27

/** Every color is one of three up here: a rose, an amber, or the teal against them. */
const atDusk = (color: string): string => {
  const [hue, strength, light] = hueOf(color)
  // What is nearly gray is linen.
  if (strength < 0.1) return colorOf([AMBER, 0.2, light])
  if (hue < 62) return colorOf([AMBER + (hue - AMBER) * 0.3, strength, light])
  if (hue < 232) return colorOf([TEAL, Math.min(strength, 0.42), light])
  return colorOf([ROSE, Math.max(0.3, Math.min(strength, 0.5)), light])
}
const duskOf = (colors: readonly string[]) => colors.map(atDusk)

const QUILT = ["#2c5a60", "#376a6c", "#254c56", "#6a3c4c", "#3f5a5a"]
/** The tape along the sides of a quilt, pale enough to be seen against the cloth. */
export const HEM = ["#cfa584", "#d9b08e", "#c49a7c"]
const OAK = ["#a8714e", "#b67d56", "#986445"]

/** Its moods differ in what is outside, and in nothing that it is made of. */
export const atticMood = (mood: Mood): Mood => ({
  ...mood,
  wall: ["#b4586a", "#c2646e", "#a64e66"],
  column: ["#8a5548", "#97604e", "#7c4b42"],
  niche: ["#c8766c", "#d2826e", "#ba6a68"],
  deep: ["#5c3340", "#663a44"],
  stone: QUILT,
  rim: OAK,
  deck: OAK,
  prop: ["#704a40", "#7c5446", "#64423c"],
  trinket: ["#4f9294", "#e4c8a8", "#d08078", "#68a8a4"],
  edge: "eaves",
})

/**
 * From the ridge down to the floor, as the evening sky is. It goes from rose to amber by a
 * dusty pink, and never by red: that is for what hurts.
 */
const SWAGS = ["#8c446a", "#b05878", "#cc7684", "#e09a80", "#ecb46c"]
const swagAt = (part: number) => {
  const at = Math.max(0, Math.min(0.999, part)) * (SWAGS.length - 1)
  const from = Math.floor(at)
  return mixed(SWAGS[from], SWAGS[from + 1], at - from)
}

type Area = Readonly<{ x: number; y: number; width: number; height: number }>

/** About so high is a swag, and so far apart is what it hangs from. */
const SWAG = { high: 250, wide: 900, sag: 150 }

/** Cloth over cloth, each pinned up where the one below it sags. */
export const cutSwags = (cut: Cutter, area: Area, seed: number) => {
  const count = Math.max(4, Math.round(area.height / SWAG.high))
  const high = area.height / count
  for (let i = count - 1; i >= 0; i -= 1) {
    const color = swagAt(i / (count - 1))
    const foot = area.y + (i + 1) * high - SWAG.sag * 0.5
    const from =
      area.x - scatter(seed, 6) * SWAG.wide - (i % 2) * SWAG.wide * 0.5
    const edge: number[] = []
    for (let x = area.x + area.width; x >= area.x - 40; x -= 45) {
      const part = (((x - from) / SWAG.wide) % 1) + 0
      edge.push(x, foot + Math.sin(part * Math.PI) * SWAG.sag)
    }
    const folds: Cut = (px, py) => {
      const at = (px - from) / SWAG.wide
      const pin = Math.round(at)
      const aside = px - from - pin * SWAG.wide
      const down = py - foot + SWAG.high * 1.15
      return (
        pin * 64 + Math.round((Math.atan2(aside, down) / Math.PI) * 11) + 32
      )
    }
    cut([area.x - 40, area.y, area.x + area.width, area.y, ...edge], {
      colors: [
        color,
        mixed(color, "#ffe0b0", 0.1),
        mixed(color, "#4c2c58", 0.14),
      ],
      light: 0.46,
      unlit: 0.2,
      cut: folds,
      lead: 5,
      inner: 1.6,
      // Cloth has no streaks, and who stands before it is seen the better.
      even: 0.7,
    })
  }
}

/** Slanting patches, and so many pixels from one seam to the next. */
const PATCH = 168
const HALF = Math.SQRT1_2
export const quilted: Cut = (x, y) =>
  Math.floor(((x + y) * HALF) / PATCH) * 211 +
  Math.floor(((x - y) * HALF) / PATCH) +
  40_000

const STITCH = { long: 20, apart: 36, wide: 5, inside: 13 }

/** Two rows of stitches along each seam, as far as stone is near the open. */
export const cutStitches = (sheet: Sheet, cells: Cells, hasStairs: boolean) => {
  const whole = stoneOf(cells, hasStairs)
  const isNear = (x: number, y: number) => {
    const [column, row] = [Math.floor(x / CELL), Math.floor(y / CELL)]
    for (let v = -1; v <= 1; v += 1)
      for (let u = -1; u <= 1; u += 1)
        if (!cells.isSolid(column + u, row + v)) return true
    return false
  }
  const half = (STITCH.wide * Math.SQRT2) / 2
  const isIn = (parts: readonly number[], x: number) => {
    for (let i = 0; i < parts.length; i += 2)
      if (x > parts[i] + 6 && x < parts[i + 1] - 6) return true
    return false
  }
  const spans: Spans = {
    top: 0,
    bottom: cells.height,
    at(y) {
      const parts = whole.at(y)
      const found: number[] = []
      for (const way of [1, -1]) {
        // Along such a seam x is as far from it as y is down.
        const first = Math.floor((way > 0 ? y : -y) / Math.SQRT2 / PATCH) - 1
        const last = first + Math.ceil(cells.width / Math.SQRT2 / PATCH) + 3
        for (let seam = first; seam <= last; seam += 1) {
          for (const inside of [-STITCH.inside, STITCH.inside]) {
            const x = (seam * PATCH + inside) * Math.SQRT2 - way * y
            const along = (x - way * y) * HALF
            const at = ((along % STITCH.apart) + STITCH.apart) % STITCH.apart
            if (at < STITCH.long && isIn(parts, x) && isNear(x, y))
              found.push(x, half)
          }
        }
      }
      const pairs: [number, number][] = []
      for (let i = 0; i < found.length; i += 2)
        pairs.push([found[i] - half, found[i] + half])
      pairs.sort((a, b) => a[0] - b[0])
      return pairs.flat()
    },
  }
  sheet.lay(spans, {
    colors: ["#d8b898"],
    light: 0.34,
    unlit: 0.62,
    lead: 1.6,
    even: 1,
  })
}

/** What a room cuts for itself, in the colors of the evening. */
export const inDusk =
  (cut: Cutter): Cutter =>
  (points, glass) =>
    cut(points, { ...glass, colors: duskOf(glass.colors) })

/** The same window, with the evening behind it. */
export const eveningOf = (picture: Picture): Picture => ({
  ...picture,
  draw: (cut, outline) => picture.draw(inDusk(cut), outline),
})

/** What a room says is the wall is so large a part of it. */
const WALL_PART = 0.13

/**
 * What a room cuts for itself, in the colors of the evening. Its own wall is left out, as
 * the cloth hangs there.
 */
export const atTwilight =
  (cut: Cutter, cells: Cells): Cutter =>
  (points: Points, glass: Glass) => {
    const reach = (at: 0 | 1) => {
      const along = points.filter((_, i) => i % 2 === at)
      return Math.max(...along) - Math.min(...along)
    }
    const part = (reach(0) * reach(1)) / (cells.width * cells.height)
    // Walls are boxes. Drapes and frames aren't, however large they are.
    if (part > WALL_PART && points.length === 8 && !glass.shines) return
    cut(points, { ...glass, colors: duskOf(glass.colors) })
  }

/** A straight brace in a corner under a ceiling, and the cloth that is nailed to it. */
export const cutBrace = (
  cut: Cutter,
  {
    x,
    y,
    way,
    reach,
  }: Readonly<{ x: number; y: number; way: 1 | -1; reach: number }>,
) => {
  cut([x, y, x + way * reach * 0.94, y, x, y + reach * 0.94], {
    colors: ["#7a3f54", "#864858"],
    light: 0.3,
    unlit: 0.7,
    cut: strips(way * 0.785, 46),
    lead: 5,
  })
  cut(limb([x - way * 8, y + reach + 8, x + way * (reach + 8), y - 8], [15]), {
    colors: OAK.map((color) => dull(color, 0.3)),
    light: 0.34,
    unlit: 0.7,
    cut: strips(-way * 0.785, 170),
    lead: 6,
  })
}

/** The low sun, as it is seen through a bull's eye in a gable. */
export const cutSun = (cut: Cutter, size: number) => {
  const sky = { unlit: 0.3, shines: true, lead: 4, inner: 2.6 }
  const low = size * 0.25
  for (const [part, color, light] of [
    [1, "#d8707c", 0.62],
    [0.74, "#ee9468", 0.72],
    [0.42, "#ffdc9c", 0.95],
  ] as const) {
    cut(ellipse(0, part === 1 ? 0 : low, size * part, size * part, 40), {
      ...sky,
      colors: [color, mixed(color, "#ffe8c0", 0.14)],
      light,
      cut: fan(0, low, part < 0.5 ? 1 : 14),
    })
  }
}

/** So far aside of its usual place is the sun, which makes its rays low ones. */
export const LOW_SUN = 2.4

/** A pair of them comes down from each ridge, one to so many cells. */
const RAFTER = { across: 32, down: 18, foot: 13 }

/** The great timbers between the cloth and the room, each pair like a tent. */
export const cutRafters = (
  cut: Cutter,
  place: (x: number, y: number) => Readonly<{ x: number; y: number }>,
  cells: Cells,
) => {
  for (let top = 0; top < cells.rows; top += RAFTER.down) {
    for (let left = 0; left < cells.columns; left += RAFTER.across) {
      for (const way of [-1, 1]) {
        const ridge = (left + RAFTER.across / 2) * CELL
        const from = place(ridge, top * CELL)
        const to = place(
          ridge + way * (RAFTER.across / 2) * CELL,
          (top + RAFTER.foot) * CELL,
        )
        cut(limb([from.x, from.y, to.x, to.y], [21]), {
          colors: ["#5c3638", "#683e3c", "#523034"],
          light: 0.42,
          unlit: 0.6,
          cut: strips(way * 0.7, 210),
          lead: 8,
          inner: 3,
        })
      }
    }
  }
}
