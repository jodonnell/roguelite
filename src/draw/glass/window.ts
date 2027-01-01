/*
 * Paints glass as the old masters did. It is cut and leaded as in `paintPart.ts`,
 * but each shape is round and lit from the upper right, a brush has been over it,
 * and the lead is a drawn line: it swells in the shadow and where it meets.
 */
import { type Painted, smooth, type Stroke } from "./brush"
import {
  channelsOf,
  clamp,
  cloudAt,
  crossingsAt,
  type Cuts,
  develop,
  GLASS_RESOLUTION,
  GLARE,
  type Grain,
  grainOf,
  LEAD_TINT,
  type Painting,
  type PaintedShape,
  type Pane,
} from "./paintPart"

/** Where the light falls from: the upper right, and a little from before it. */
const SUN = [0.5, -0.62, 0.6] as const
/** And the cold light that comes back from behind it. */
const SKY = [-0.8, 0.42, 0.42] as const
const SKY_COLOR = [0.42, 0.42, 0.9] as const
/** How much more light falls on whoever has to be found, and how rich that is. */
const LIT = { more: 1.45, richer: 1.3 }
/** The rim of light on their upper side, in units: how wide, and how far to the right. */
const RIM = { wide: 9, right: 3, color: [0.95, 0.8, 1.05], much: 0.75 }
const INK = [0.05, 0.022, 0.05] as const
/** The shadow that glass throws on what lies under it reaches so far. */
const SHADOW_REACH = 9

type Color = readonly [number, number, number]
const mixTo = (from: Color, to: Color, part: number): Color => [
  from[0] + (to[0] - from[0]) * part,
  from[1] + (to[1] - from[1]) * part,
  from[2] + (to[2] - from[2]) * part,
]
const readColor = (color: string) => channelsOf(color) as unknown as Color

/** Shadow is not black: it goes to violet, and light goes to yellow. */
const deepOf = ([red, green, blue]: Color): Color => [
  red * 0.42 + 0.03,
  green * 0.26,
  blue * 0.46 + 0.07,
]
const highOf = (color: Color): Color => mixTo(color, [1, 0.9, 0.62], 0.3)

/** For each unit of a shape: how it is lit, and how far in it is. */
type Form = Readonly<{
  left: number
  top: number
  width: number
  height: number
  sun: Float32Array
  sky: Float32Array
  inside: Float32Array
}>

const blur = (
  field: Float32Array,
  width: number,
  height: number,
  by: number,
) => {
  const made = new Float32Array(field.length)
  const pass = (
    from: Float32Array,
    to: Float32Array,
    lines: number,
    length: number,
    line: number,
    step: number,
  ) => {
    for (let i = 0; i < lines; i += 1) {
      let sum = 0
      const at = (n: number) =>
        n < 0 || n >= length ? 0 : from[i * line + n * step]
      for (let n = -by; n <= by; n += 1) sum += at(n)
      for (let n = 0; n < length; n += 1) {
        to[i * line + n * step] = sum / (by * 2 + 1)
        sum += at(n + by + 1) - at(n - by)
      }
    }
  }
  pass(field, made, height, width, width, 1)
  pass(made, field, width, height, 1, width)
}

const EDGE = 4

/** Blows a flat shape up like a cushion, and lights it. */
const formOf = (
  curve: readonly number[],
  { round, relief = 1 }: Painted,
): Form => {
  const across = curve.filter((_, i) => i % 2 === 0)
  const down = curve.filter((_, i) => i % 2 === 1)
  const left = Math.floor(Math.min(...across)) - EDGE
  const top = Math.floor(Math.min(...down)) - EDGE
  const width = Math.ceil(Math.max(...across)) + EDGE - left
  const height = Math.ceil(Math.max(...down)) + EDGE - top
  const inside = new Float32Array(width * height)
  for (let row = 0; row < height; row += 1) {
    const crossings = crossingsAt(curve, row + 0.5 + top)
    for (let i = 0; i < crossings.length; i += 2) {
      const to = Math.round(crossings[i + 1] - left)
      for (let x = Math.round(crossings[i] - left); x < to; x += 1) {
        inside[row * width + x] = 1000
      }
    }
  }
  const DIAGONAL = Math.SQRT2
  let most = 1
  for (const way of [1, -1]) {
    const start = way > 0 ? 0 : inside.length - 1
    for (let n = 0; n < inside.length; n += 1) {
      const i = start + n * way
      if (inside[i] === 0) continue
      inside[i] = Math.min(
        inside[i],
        inside[i - way] + 1,
        inside[i - way * width] + 1,
        inside[i - way * (width - 1)] + DIAGONAL,
        inside[i - way * (width + 1)] + DIAGONAL,
      )
      if (way < 0) most = Math.max(most, inside[i])
    }
  }
  const curves = Math.min(round ?? most, most)
  const bulge = new Float32Array(inside.length)
  for (let i = 0; i < inside.length; i += 1) {
    const part = 1 - Math.min(1, inside[i] / curves)
    bulge[i] = curves * Math.sqrt(1 - part * part)
  }
  const by = Math.max(1, Math.round(curves * 0.16))
  blur(bulge, width, height, by)
  blur(bulge, width, height, by)
  const sun = new Float32Array(inside.length)
  const sky = new Float32Array(inside.length)
  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      const i = y * width + x
      const right = (bulge[i - 1] - bulge[i + 1]) * 0.5 * relief
      const low = (bulge[i - width] - bulge[i + width]) * 0.5 * relief
      const long = Math.sqrt(right * right + low * low + 1)
      sun[i] = (right * SUN[0] + low * SUN[1] + SUN[2]) / long - SUN[2]
      const back = (right * SKY[0] + low * SKY[1] + SKY[2]) / long
      sky[i] = Math.max(0, back - SKY[2]) ** 2
    }
  }
  return { left, top, width, height, sun, sky, inside }
}

/** Reads a field between its points. */
const readAt = (
  field: Float32Array,
  { left, top, width, height }: Form,
  x: number,
  y: number,
) => {
  const across = Math.max(0, Math.min(width - 1.01, x - left - 0.5))
  const down = Math.max(0, Math.min(height - 1.01, y - top - 0.5))
  const i = (down | 0) * width + (across | 0)
  const u = across - (across | 0)
  const v = down - (down | 0)
  return (
    (field[i] * (1 - u) + field[i + 1] * u) * (1 - v) +
    (field[i + width] * (1 - u) + field[i + width + 1] * u) * v
  )
}

const widthAt = (widths: readonly number[], part: number) => {
  const at = part * (widths.length - 1)
  const i = Math.min(widths.length - 2, Math.floor(at))
  if (widths.length === 1) return widths[0]
  return widths[i] + (widths[i + 1] - widths[i]) * (at - i)
}

/** All that the brush has left on the glass. */
type Enamel = Readonly<{
  /** How much lighter or darker the glass is. */
  tone: Float32Array
  /** The color that lies on it, and in the fourth place how thick it lies. */
  color: Float32Array
}>

const brushOn = (
  shapes: readonly PaintedShape[],
  { places, panes, left, top, width, height }: Cuts,
  { fine }: Grain,
): Enamel => {
  const tone = new Float32Array(places.length)
  const color = new Float32Array(places.length * 4)
  const wet = new Float32Array(places.length)

  const lay = (stroke: Stroke, shape: number) => {
    const { width: widths, soft, isFilled = false, paint, strength } = stroke
    const way = smooth(stroke.points, isFilled)
    const isTone = paint === "shade" || paint === "light"
    const [red, green, blue] =
      paint === "ink" || isTone ? INK : readColor(paint)
    const reach = Math.max(...widths) / 2 + soft + 1
    let first = Infinity
    let last = -Infinity
    let from = Infinity
    let to = -Infinity
    const wetten = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      each: (x: number, y: number, i: number) => void,
    ) => {
      const c1 = Math.max(0, Math.floor((x1 - left) * GLASS_RESOLUTION))
      const c2 = Math.min(width - 1, Math.ceil((x2 - left) * GLASS_RESOLUTION))
      const r1 = Math.max(0, Math.floor((y1 - top) * GLASS_RESOLUTION))
      const r2 = Math.min(height - 1, Math.ceil((y2 - top) * GLASS_RESOLUTION))
      first = Math.min(first, r1)
      last = Math.max(last, r2)
      from = Math.min(from, c1)
      to = Math.max(to, c2)
      for (let row = r1; row <= r2; row += 1) {
        const y = (row + 0.5) / GLASS_RESOLUTION + top
        for (let column = c1; column <= c2; column += 1) {
          each(
            (column + 0.5) / GLASS_RESOLUTION + left,
            y,
            row * width + column,
          )
        }
      }
    }
    if (isFilled) {
      const across = way.filter((_, i) => i % 2 === 0)
      const down = way.filter((_, i) => i % 2 === 1)
      const y2 = Math.max(...down)
      for (let y = Math.min(...down); y <= y2; y += 1 / GLASS_RESOLUTION) {
        const row = Math.floor((y - top) * GLASS_RESOLUTION)
        const middle = (row + 0.5) / GLASS_RESOLUTION + top
        const crossings = crossingsAt(way, middle)
        for (let i = 0; i < crossings.length; i += 2) {
          wetten(crossings[i], middle, crossings[i + 1], middle, (x, _, at) => {
            if (Math.floor(at / width) !== row) return
            const edge = Math.min(x - crossings[i], crossings[i + 1] - x)
            wet[at] = Math.max(wet[at], clamp(edge / soft + 0.5))
          })
        }
      }
      if (across.length === 0) return
    } else {
      const count = way.length / 2 - 1
      for (let n = 0; n < count; n += 1) {
        const [x1, y1, x2, y2] = way.slice(n * 2, n * 2 + 4)
        const right = x2 - x1
        const down = y2 - y1
        const long = right * right + down * down || 1
        wetten(
          Math.min(x1, x2) - reach,
          Math.min(y1, y2) - reach,
          Math.max(x1, x2) + reach,
          Math.max(y1, y2) + reach,
          (x, y, i) => {
            const part = clamp(((x - x1) * right + (y - y1) * down) / long)
            const toX = x - x1 - part * right
            const toY = y - y1 - part * down
            const far = Math.sqrt(toX * toX + toY * toY)
            const half = widthAt(widths, (n + part) / count) / 2
            const much = clamp((half - far) / soft + 0.5)
            if (much > wet[i]) wet[i] = much
          },
        )
      }
    }
    for (let row = first; row <= last; row += 1) {
      for (let i = row * width + from; i <= row * width + to; i += 1) {
        if (wet[i] === 0) continue
        // A brush is never quite even.
        const dry = 0.8 + 0.4 * cloudAt(fine, (i % width) * 0.7, row * 0.7)
        const much = Math.min(1, wet[i] * strength * dry)
        wet[i] = 0
        if (panes[places[i]]?.shape !== shape) continue
        if (isTone) {
          tone[i] += paint === "light" ? much : -much
          continue
        }
        color[i * 4] += (red - color[i * 4]) * much
        color[i * 4 + 1] += (green - color[i * 4 + 1]) * much
        color[i * 4 + 2] += (blue - color[i * 4 + 2]) * much
        color[i * 4 + 3] += (1 - color[i * 4 + 3]) * much
      }
    }
  }

  for (const [number, { painted }] of shapes.entries()) {
    for (const stroke of painted.strokes ?? []) {
      lay(stroke, number + 1)
    }
  }
  return { tone, color }
}

type Lead = Readonly<{
  /** The nearest place on a seam for each pixel, and how thick it is there. */
  seamX: Int16Array
  seamY: Int16Array
  thickness: Float32Array
  /** The number of the shape that lies on top there, or 0 between its own panes. */
  over: Uint8Array
}>

/** So much thicker is the lead where three pieces meet, as it was soldered there. */
const SOLDER = 1.5

const layLead = ({ places, panes, width, height }: Cuts): Lead => {
  const count = places.length
  const seamX = new Int16Array(count)
  const seamY = new Int16Array(count)
  const thickness = new Float32Array(count)
  const over = new Uint8Array(count)
  const far = new Float32Array(count).fill(Infinity)
  const meet = (i: number, other: number) => {
    if (places[i] === places[other]) return
    const a = panes[places[i]]
    const b = panes[places[other]]
    const isInner = a !== null && a.shape === b?.shape
    const upper = (a?.shape ?? 0) > (b?.shape ?? 0) ? a : b
    let lead = (isInner ? upper?.inner : upper?.outer) ?? 0
    // Only what is cut has joints. A shape that lies on top has a whole outline.
    if (isInner) {
      for (const by of [1, -1, width, -width]) {
        const near = panes[places[i + by] ?? 0]
        if (near !== a && near !== b) lead *= SOLDER
      }
    }
    for (const at of [i, other]) {
      if (lead < thickness[at]) continue
      thickness[at] = lead
      far[at] = (-lead * GLASS_RESOLUTION) / 2
      over[at] = isInner ? 0 : (upper?.shape ?? 0)
      seamX[at] = at % width
      seamY[at] = Math.floor(at / width)
    }
  }
  for (let y = 0; y < height; y += 1) {
    for (let i = y * width; i < (y + 1) * width; i += 1) {
      if (i + 1 < (y + 1) * width) meet(i, i + 1)
      if (i + width < count) meet(i, i + width)
    }
  }
  const hear = (i: number, x: number, y: number, from: number) => {
    if (far[from] === Infinity) return
    const right = seamX[from] - x
    const down = seamY[from] - y
    const now =
      Math.sqrt(right * right + down * down) -
      (thickness[from] * GLASS_RESOLUTION) / 2
    if (now >= far[i]) return
    far[i] = now
    seamX[i] = seamX[from]
    seamY[i] = seamY[from]
    thickness[i] = thickness[from]
    over[i] = over[from]
  }
  for (const way of [1, -1]) {
    for (let row = 0; row < height; row += 1) {
      const y = way > 0 ? row : height - 1 - row
      for (let column = 0; column < width; column += 1) {
        const x = way > 0 ? column : width - 1 - column
        const i = y * width + x
        if (column > 0) hear(i, x, y, i - way)
        if (row === 0) continue
        const before = i - way * width
        hear(i, x, y, before)
        if (column > 0) hear(i, x, y, before - way)
        if (column < width - 1) hear(i, x, y, before + way)
      }
    }
  }
  return { seamX, seamY, thickness, over }
}

/** The colors of a pane from its shadow, over its own, to its light. */
type Tones = Readonly<{ deep: Color; own: Color; high: Color }>

const tonesOf = ({ red, green, blue }: Pane, painted: Painted): Tones => {
  const own: Color = [red, green, blue]
  return {
    deep: mixTo(
      own,
      painted.deep ? readColor(painted.deep) : deepOf(own),
      painted.depth ?? 1,
    ),
    own,
    high: painted.high ? readColor(painted.high) : highOf(own),
  }
}

/** How far each pixel is from the edge of the lead, and how the lead shines. */
type Lines = Readonly<{ far: Float32Array; shine: Float32Array }>

const OUTSIDE = 6

/** Draws the lead as a pen would, with a line that swells and thins. */
const drawLines = (
  { places, panes, width }: Cuts,
  { seamX, seamY, thickness, over }: Lead,
  broad: Float32Array,
): Lines => {
  const rough = new Float32Array(places.length)
  const shine = new Float32Array(places.length)
  for (let i = 0; i < places.length; i += 1) {
    const column = i % width
    const row = (i - column) / width
    const toX = (column - seamX[i]) / GLASS_RESOLUTION
    const toY = (row - seamY[i]) / GLASS_RESOLUTION
    const long = Math.sqrt(toX * toX + toY * toY)
    /** Whether it lies under the shape whose edge is nearest. */
    const isUnder = over[i] > 0 && (panes[places[i]]?.shape ?? 0) < over[i]
    // Its line is thick below and behind, and thin where light falls on it.
    const side = long ? (toY * 0.8 - toX * 0.6) / long : 0
    const swell =
      over[i] > 0
        ? 1 + 0.42 * (isUnder ? side : -side)
        : 0.62 +
          0.75 *
            cloudAt(
              broad,
              (column / GLASS_RESOLUTION) * 1.7 + 90,
              (row / GLASS_RESOLUTION) * 1.7,
            )
    const half = (thickness[i] / 2) * swell || 1
    rough[i] = Math.min(40, long - half)
    shine[i] = Math.max(0, (toX * 0.5 - toY * 0.8) / half)
  }
  // Pixels make steps in it, which are smoothed away. Nothing is seen of those
  // that lie well outside.
  let far = rough
  const last = places.length - 1
  for (const step of [1, width, 1, width]) {
    const made = far.slice()
    for (let i = 2 * step; i <= last - 2 * step; i += 1) {
      if (places[i] === 0 && far[i] > OUTSIDE) continue
      made[i] =
        (far[i - 2 * step] +
          far[i + 2 * step] +
          (far[i - step] + far[i + step]) * 4 +
          far[i] * 6) /
        16
    }
    far = made
  }
  return { far, shine }
}

const HATCH_EVERY = 4.4

/** Goes over glass that is cut already, with a brush and with lead. */
const paintWindow = (cuts: Cuts, shapes: readonly PaintedShape[]): Painting => {
  const grain = grainOf()
  const { broad, streaks, fine } = grain
  const { places, panes, width, height, left, top } = cuts
  const lead = layLead(cuts)
  const { thickness, over } = lead
  const forms = shapes.map(({ curve, painted }) => formOf(curve, painted))
  const enamel = brushOn(shapes, cuts, grain)
  const tones = panes.map(
    (pane) => pane && tonesOf(pane, shapes[pane.shape - 1].painted),
  )
  const { far, shine } = drawLines(cuts, lead, broad)

  const normal = new Uint8Array(places.length * 4)
  const flash = new Uint8Array(places.length * 4)
  /** Whether nothing is above it there, where light comes from. */
  const isAtTop = (row: number, column: number) => {
    const up = row - RIM.wide * GLASS_RESOLUTION
    const right = Math.min(width - 1, column + RIM.right * GLASS_RESOLUTION)
    return up < 0 || places[up * width + right] === 0
  }
  const light = new Float32Array(3)
  const glare = new Float32Array(3)
  for (let i = 0; i < places.length; i += 1) {
    const column = i % width
    const row = (i - column) / width
    const pane = panes[places[i]]
    const tone = tones[places[i]]
    const x = column / GLASS_RESOLUTION
    const y = row / GLASS_RESOLUTION
    const isUnder = over[i] > 0 && (pane?.shape ?? 0) < over[i]
    const hasLead = thickness[i] > 0
    const clear = hasLead ? clamp(far[i] * GLASS_RESOLUTION * 0.7 + 0.5) : 1
    const alpha = pane ? 1 : 1 - clear
    if (alpha === 0) continue

    const metal = (0.03 + 0.17 * shine[i] ** 3) * (1 - clear)
    light.fill(0)
    glare.fill(0)
    if (pane && tone && clear > 0) {
      const { painted } = shapes[pane.shape - 1]
      const form = forms[pane.shape - 1]
      const placeX = (column + 0.5) / GLASS_RESOLUTION + left
      const placeY = (row + 0.5) / GLASS_RESOLUTION + top
      const { offX, offY } = pane
      const right =
        painted.grain === undefined ? pane.right : Math.cos(painted.grain)
      const down =
        painted.grain === undefined ? pane.down : Math.sin(painted.grain)
      const run = cloudAt(
        streaks,
        (x * right + y * down) * 0.3 + offX,
        (y * right - x * down) * 1.6 + offY,
      )
      const cloud = cloudAt(broad, x * 1.1 + offX, y * 1.1 + offY)
      const speck = cloudAt(fine, x + offX, y + offY) - 0.5
      const sun = readAt(form.sun, form, placeX, placeY)
      const sky = readAt(form.sky, form, placeX, placeY)
      let lit =
        0.53 +
        sun * 0.9 +
        (run - 0.5) * 0.34 +
        (cloud - 0.5) * 0.3 +
        speck * 0.12 +
        enamel.tone[i]
      if (isUnder) lit -= 0.32 * Math.exp(-Math.max(0, far[i]) / SHADOW_REACH)
      // Shadow is brushed on, and shows the way that the brush went.
      const dim = clamp((0.62 - lit) * 2)
      lit += (run - 0.5) * 0.5 * dim
      if (painted.hatch && dim > 0) {
        const inside = readAt(form.inside, form, placeX, placeY)
        const wave =
          (placeY * 0.8 + placeX * 0.6 + inside * 0.7 + cloud * 7) / HATCH_EVERY
        const ridge = Math.abs(wave - Math.floor(wave) - 0.5) * 2
        lit -= painted.hatch * clamp((dim * 0.85 - ridge) * 2.5)
      }
      const level = clamp(lit)
      let [red, green, blue] =
        level < 0.5
          ? mixTo(tone.deep, tone.own, level * 2)
          : mixTo(tone.own, tone.high, level * 2 - 1)
      const paint = enamel.color[i * 4 + 3]
      if (paint > 0) {
        const from = i * 4
        red += (enamel.color[from] / paint - red) * paint
        green += (enamel.color[from + 1] / paint - green) * paint
        blue += (enamel.color[from + 2] / paint - blue) * paint
      }
      // Glass is deeper beside its lead, and light comes through its middle.
      const edge = hasLead ? 0.62 + 0.38 * clamp(far[i] / 8) : 1
      const through = pane.light * edge * (0.92 + level * 0.62)
      const back = sky * 0.9 * (1 - paint)
      light[0] = red * through + SKY_COLOR[0] * back
      light[1] = green * through + SKY_COLOR[1] * back
      light[2] = blue * through + SKY_COLOR[2] * back
      if (cuts.isLit) {
        const gray = light[0] * 0.3 + light[1] * 0.55 + light[2] * 0.15
        const rim = isAtTop(row, column) ? RIM.much * (1 - paint) : 0
        for (let channel = 0; channel < 3; channel += 1) {
          const rich = gray + (light[channel] - gray) * LIT.richer
          light[channel] =
            Math.max(0, rich) * LIT.more + RIM.color[channel] * rim * edge
        }
      }
      const isDark = pane.light < 0.6
      for (let channel = 0; channel < 3; channel += 1) {
        glare[channel] = isDark
          ? light[channel]
          : GLARE[channel] * (0.55 + 0.3 * edge) + light[channel] * 0.7
      }
    }
    for (let channel = 0; channel < 3; channel += 1) {
      const dark = metal * LEAD_TINT[channel]
      light[channel] = dark + light[channel] * clear
      glare[channel] = dark + glare[channel] * clear
    }
    develop(light, alpha, normal, i * 4)
    develop(glare, alpha, flash, i * 4)
  }
  return { normal, flash, width, height, left, top }
}

/** The same picture, half as wide and half as high. */
const halve = (
  pixels: Uint8Array,
  width: number,
  height: number,
): Uint8Array<ArrayBuffer> => {
  const wide = Math.ceil(width / 2)
  const high = Math.ceil(height / 2)
  const half = new Uint8Array(wide * high * 4)
  for (let row = 0; row < high; row += 1) {
    const above = row * 2 * width
    const below = Math.min(row * 2 + 1, height - 1) * width
    for (let column = 0; column < wide; column += 1) {
      const left = column * 2
      const right = Math.min(left + 1, width - 1)
      const to = (row * wide + column) * 4
      for (let i = 0; i < 4; i += 1) {
        half[to + i] =
          (pixels[(above + left) * 4 + i] +
            pixels[(above + right) * 4 + i] +
            pixels[(below + left) * 4 + i] +
            pixels[(below + right) * 4 + i] +
            2) >>
          2
      }
    }
  }
  return half
}

/**
 * Paints what is cut. It takes long, so it is done on another thread. The glare is
 * seen for a moment only, so a quarter of its pixels will do: all that is painted
 * for a run lies on the graphics card.
 */
export const paintCuts = (cuts: Cuts): Painting => {
  const painting = paintWindow(cuts, cuts.shapes)
  const { flash, width, height } = painting
  return { ...painting, flash: halve(flash, width, height) }
}
