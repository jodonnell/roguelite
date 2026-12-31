import {
  type Cuts,
  type Glass,
  grainOf,
  cloudAt,
  cutPanes,
  GLASS_RESOLUTION,
  outlinesOf,
  type Pieces,
  scatter,
  type Shape,
} from "./paintPart"

/*
 * Paints cut stones, set in gold wire within dark lead. Each pane has a bevel
 * around it and facets below its table, each with a slope of its own. What is
 * painted is the light from within. The glints of the light in the room are kept
 * by themselves, sorted by the way that they face, so that they wander over a
 * figure when it moves. See `glints.ts`.
 */

/** From its depths to where the light gathers in it. */
type Ramp = readonly [string, string, string, string]

export type Gem = Readonly<{
  ramp: Ramp
  /**
   * "table" is large and calm with a bevel, "brilliant" has a star of facets, and
   * "dome" is polished round.
   */
  style?: "table" | "brilliant" | "dome"
  bevel?: number
  /** How much the whole shape bulges, from 0 to 1. */
  round?: number
  /** Where the light in it is, how far it reaches, and how strong it is. */
  heart?: readonly [x: number, y: number, reach: number, light?: number]
  /** How bright all of it is: 0.5 if it isn't said. */
  light?: number
  /** How much the room's light glints on it. */
  shine?: number
  /** How much it glows into what is around it. */
  glow?: number
  /** Where a star of light flashes on it now and then. */
  spark?: readonly [x: number, y: number]
  /** Whether its own cuts are gold wire, or just dark. */
  isPlain?: boolean
}>

/** A shape cut from a stone. */
export const gem = (
  points: Shape["points"],
  stone: Gem,
  more: Omit<Shape, "points" | "colors" | "gem"> = {},
): Shape => ({ points, colors: [stone.ramp[2]], gem: stone, ...more })

export const isJewel = (glass: Glass) =>
  glass.some((shape) => shape.gem !== undefined)

/** Where stars of light flash on a piece of glass. */
export const sparksOf = (glass: Glass) =>
  glass.flatMap((shape) => (shape.gem?.spark ? [shape.gem.spark] : []))

/** How many ways glints are sorted by. */
export const GLINT_WAYS = 3
/** Empty rows between the pictures, or they would show in each other from afar. */
const GAP = 16
/** One pixel of the glow is this many of the picture. */
export const GLOW_BLOCK = 8
/** How many of those the glow goes past the picture. */
export const GLOW_EDGE = 6

/** The pictures of a part, one under the other, as wide as each other. */
export type Jewel = Readonly<{
  /** The stones, the same glaring, and the glints of each way. */
  sheet: Uint8Array<ArrayBuffer>
  width: number
  height: number
  /** From the top of one picture to that of the next. */
  each: number
  left: number
  top: number
  glow: Uint8Array<ArrayBuffer>
  glowWidth: number
  glowHeight: number
}>

type Color = readonly [number, number, number]
const read = (color: string): Color => {
  const [red, green, blue] = [1, 3, 5].map(
    (at) => parseInt(color.slice(at, at + 2), 16) / 255,
  )
  return [red, green, blue]
}
const clamp = (value: number, least = 0, most = 1) =>
  Math.max(least, Math.min(most, value))
const smooth = (from: number, to: number, value: number) => {
  const part = clamp((value - from) / (to - from))
  return part * part * (3 - 2 * part)
}

/** How bright each color of a ramp is. */
const STOPS = [0, 0.38, 0.72, 1.12] as const
const colorAt = (ramp: readonly Color[], light: number, to: Float32Array) => {
  let i = 0
  while (i < 2 && light > STOPS[i + 1]) i += 1
  const part = clamp((light - STOPS[i]) / (STOPS[i + 1] - STOPS[i]))
  for (let channel = 0; channel < 3; channel += 1) {
    const from = ramp[i][channel]
    to[channel] = from + (ramp[i + 1][channel] - from) * part
  }
}

const GOLD = ["#3a160c", "#a3611c", "#f0b43c", "#fff4c0"].map(read)
const DARK: Color = [0.055, 0.035, 0.1]
const GLARE: Color = [1, 0.97, 0.86]

type Seams = Readonly<{
  /** The nearest seam for each pixel, or -1. */
  nearest: Int32Array
  /** For each seam: where it is, half its width, and which shape it is around. */
  x: Float32Array
  y: Float32Array
  half: Float32Array
  around: Uint8Array
  /** From the edge of the lead, in units. */
  far: Float32Array
}>

const OUTER = 5.5
const INNER = 2.8

function* findSeams(
  { places, panes }: Cuts,
  glass: Glass,
  width: number,
  height: number,
): Pieces<Seams> {
  const count = places.length
  const x = new Float32Array(count)
  const y = new Float32Array(count)
  const half = new Float32Array(count)
  const around = new Uint8Array(count)
  const hits = new Uint8Array(count)
  const shapeAt = (i: number) => panes[places[i]]?.shape ?? 0
  /** How much of what is near is this shape or lies over it. */
  const slopeAt = (i: number, shape: number, step: number) => {
    const [before, after] = [i - 5 * step, i + 5 * step]
    const isIn = (at: number) =>
      at >= 0 && at < count && shapeAt(at) >= shape ? 1 : 0
    return isIn(before) - isIn(after)
  }
  const meet = (i: number, other: number, atX: number, atY: number) => {
    if (places[i] === places[other]) return
    const [a, b] = [shapeAt(i), shapeAt(other)]
    const top = Math.max(a, b)
    const { outer = OUTER, inner = INNER } = glass[top - 1]
    const isInner = a === b
    // It swells to the underside, and thins where light falls on it.
    let wide = isInner ? inner : outer
    if (!isInner && wide > 0) {
      const across = slopeAt(i, top, 1)
      const down = slopeAt(i, top, width)
      const long = Math.hypot(across, down) || 1
      wide *= 1 + (0.34 * (down * 0.9 - across * 0.1)) / long
    } else {
      wide *= 0.75 + 0.5 * (0.5 + 0.5 * Math.sin(atX * 0.021 + atY * 0.034))
    }
    for (const at of [i, other]) {
      const before = hits[at]
      x[at] = (x[at] * before + atX) / (before + 1)
      y[at] = (y[at] * before + atY) / (before + 1)
      hits[at] += 1
      half[at] = Math.max(half[at], wide / 2)
      if (!isInner) around[at] = Math.max(around[at], top)
    }
  }
  for (let row = 0; row < height; row += 1) {
    for (let column = 0; column < width; column += 1) {
      const i = row * width + column
      if (column + 1 < width) meet(i, i + 1, column + 0.5, row)
      if (row + 1 < height) meet(i, i + width, column, row + 0.5)
    }
    yield
  }
  // A seam goes from pixel to pixel in steps, which are evened out here.
  let even = { x, y, half }
  for (const reach of [2, 3]) {
    const before = even
    const next = { x: x.slice(), y: y.slice(), half: half.slice() }
    for (let row = reach; row < height - reach; row += 1) {
      for (let column = reach; column < width - reach; column += 1) {
        const i = row * width + column
        if (!hits[i]) continue
        const wide = half[i] > 0
        let sum = 0
        let [sumX, sumY, sumHalf] = [0, 0, 0]
        for (let v = -reach; v <= reach; v += 1) {
          for (let u = -reach; u <= reach; u += 1) {
            const at = i + v * width + u
            if (!hits[at] || around[at] !== around[i]) continue
            if (half[at] > 0 !== wide) continue
            sum += 1
            sumX += before.x[at]
            sumY += before.y[at]
            sumHalf += before.half[at]
          }
        }
        // Corners stay sharp: only its thickness is evened out from afar.
        next.x[i] = reach === 2 ? sumX / sum : before.x[i]
        next.y[i] = reach === 2 ? sumY / sum : before.y[i]
        next.half[i] = sumHalf / sum
      }
      yield
    }
    even = next
  }

  const nearest = new Int32Array(count).fill(-1)
  const far = new Float32Array(count).fill(1e6)
  const hear = (i: number, atX: number, atY: number, seam: number) => {
    if (seam < 0) return
    const now =
      Math.hypot(even.x[seam] - atX, even.y[seam] - atY) / GLASS_RESOLUTION -
      even.half[seam]
    if (now >= far[i]) return
    far[i] = now
    nearest[i] = seam
  }
  for (let i = 0; i < count; i += 1) {
    if (hits[i]) hear(i, i % width, Math.floor(i / width), i)
  }
  yield
  for (const way of [1, -1]) {
    for (let line = 1; line < height; line += 1) {
      const row = way > 0 ? line : height - 1 - line
      for (let place = 1; place < width - 1; place += 1) {
        const column = way > 0 ? place : width - 1 - place
        const i = row * width + column
        const before = i - way * width
        hear(i, column, row, nearest[i - way])
        hear(i, column, row, nearest[before - way])
        hear(i, column, row, nearest[before])
        hear(i, column, row, nearest[before + way])
      }
      yield
    }
  }
  return { nearest, ...even, around, far }
}

/** What there is to know of a pane before it is painted, in pixels. */
type Stone = { x: number; y: number; size: number; deep: number }

const measure = ({ places, panes }: Cuts, far: Float32Array, width: number) => {
  const stones: Stone[] = panes.map(() => ({ x: 0, y: 0, size: 0, deep: 1 }))
  for (let i = 0; i < places.length; i += 1) {
    const stone = stones[places[i]]
    stone.x += i % width
    stone.y += Math.floor(i / width)
    stone.size += 1
    if (far[i] < 1e5) stone.deep = Math.max(stone.deep, far[i])
  }
  for (const stone of stones) {
    stone.x /= stone.size || 1
    stone.y /= stone.size || 1
  }
  return stones
}

const BEVEL = 6
const TURN = Math.PI * 2
/** Bevels go around in so many pieces. */
const BEVEL_WAYS = 11
/** The room's light, as glints are sorted by it. */
export const wayOf = (i: number) => (i / GLINT_WAYS) * TURN - Math.PI / 2

export function* paintJewel(glass: Glass): Pieces<Jewel> {
  const { broad, streaks } = yield* grainOf()
  const outlines = outlinesOf(glass)
  const { width, height, left, top, curves } = outlines
  const cuts = yield* cutPanes(glass, outlines)
  const { places, panes } = cuts
  const seams = yield* findSeams(cuts, glass, width, height)
  const { nearest, far } = seams
  const stones = measure(cuts, far, width)
  const count = width * height

  const looks = glass.map((shape, i) => {
    const curve = curves[i]
    let [fromX, toX, fromY, toY] = [1e9, -1e9, 1e9, -1e9]
    for (let at = 0; at < curve.length; at += 2) {
      fromX = Math.min(fromX, curve[at])
      toX = Math.max(toX, curve[at])
      fromY = Math.min(fromY, curve[at + 1])
      toY = Math.max(toY, curve[at + 1])
    }
    const { colors, light = 0.9 } = shape
    const stone: Gem = shape.gem ?? {
      ramp: [colors[0], colors[0], colors[0], colors[0]],
      style: "dome",
      light: light * 0.5,
      shine: 0,
    }
    return {
      style: "table" as const,
      bevel: BEVEL,
      round: 0.6,
      light: 0.5,
      shine: 1,
      glow: 0.1,
      isPlain: false,
      ...stone,
      ramp: stone.ramp.map(read),
      x: (fromX + toX) / 2,
      y: (fromY + toY) / 2,
      across: (toX - fromX) / 2,
      down: (toY - fromY) / 2,
    }
  })

  // The way out of each pane, evened out, or facets would have ragged ends.
  let wayX = new Float32Array(count)
  let wayY = new Float32Array(count)
  for (let i = 0; i < count; i += 1) {
    const seam = nearest[i]
    if (seam < 0 || places[i] === 0) continue
    const x = seams.x[seam] - (i % width)
    const y = seams.y[seam] - Math.floor(i / width)
    const long = Math.hypot(x, y) || 1
    wayX[i] = x / long
    wayY[i] = y / long
  }
  yield
  for (const step of [1, width, 2, width * 2]) {
    const nextX = wayX.slice()
    const nextY = wayY.slice()
    for (let i = step * 2; i < count - step * 2; i += 1) {
      const place = places[i]
      if (place === 0) continue
      for (const at of [i - step * 2, i - step, i + step, i + step * 2]) {
        if (places[at] !== place) continue
        nextX[i] += wayX[at]
        nextY[i] += wayY[at]
      }
    }
    wayX = nextX
    wayY = nextY
    yield
  }

  // Then which way everything slopes, and which facet it is in.
  const facets = new Uint16Array(count)
  const slopeX = new Float32Array(count)
  const slopeY = new Float32Array(count)
  /** How much brighter or darker a facet is than its stone. */
  const gleam = new Float32Array(count)
  for (let i = 0; i < count; i += 1) {
    const column = i % width
    if (column === 0) yield
    const pane = panes[places[i]]
    const seam = nearest[i]
    if (!pane || seam < 0) continue
    const row = Math.floor(i / width)
    const look = looks[pane.shape - 1]
    const { deep, x: middleX, y: middleY } = stones[places[i]]
    let outX = wayX[i]
    let outY = wayY[i]
    const long = Math.hypot(outX, outY) || 1
    outX /= long
    outY /= long
    const bevel = Math.min(look.bevel, deep * 0.55)
    const id = places[i]
    if (look.style === "dome") {
      const steep = 1 - clamp(far[i] / deep)
      slopeX[i] = outX * steep
      slopeY[i] = outY * steep
      facets[i] = 1
      continue
    }
    if (far[i] < bevel) {
      const turn = Math.atan2(outY, outX) / TURN + 1 + scatter(id, 11)
      const way = Math.floor(turn * BEVEL_WAYS) % BEVEL_WAYS
      const angle = ((way + 0.5) / BEVEL_WAYS - scatter(id, 11)) * TURN
      slopeX[i] = Math.cos(angle) * 0.8
      slopeY[i] = Math.sin(angle) * 0.8
      facets[i] = 40 + way
      gleam[i] = (scatter(id, way + 40) - 0.5) * 0.1
      continue
    }
    // Below the table the back of the stone is seen, which is cut to a point.
    const x = column - middleX
    const y = row - middleY
    const isStar = look.style === "brilliant"
    const ways = isStar ? 8 : 5
    const turn = Math.atan2(y, x) / TURN + 1 + scatter(id, 12)
    const way = Math.floor(turn * ways) % ways
    const reach = Math.hypot(x, y) / GLASS_RESOLUTION
    const within = ((turn * ways) % 1) - 0.5
    const ring =
      isStar && reach * Math.cos((within * TURN) / ways) < deep * 0.5 ? 1 : 0
    const facet = way + ring * ways
    const lean = 0.25 + 0.4 * scatter(id, facet + 60)
    const angle = ((way + 0.5) / ways - scatter(id, 12)) * TURN + ring * Math.PI
    slopeX[i] = Math.cos(angle) * lean
    slopeY[i] = Math.sin(angle) * lean
    facets[i] = 1 + facet
    gleam[i] = (scatter(id, facet + 80) - 0.5) * (isStar ? 0.42 : 0.2)
  }

  const each = height + GAP
  const pictures = 2 + GLINT_WAYS
  const sheet = new Uint8Array(width * each * pictures * 4)
  const glowWidth = Math.ceil(width / GLOW_BLOCK) + GLOW_EDGE * 2
  const glowHeight = Math.ceil(height / GLOW_BLOCK) + GLOW_EDGE * 2
  let glowing = new Float32Array(glowWidth * glowHeight * 3)
  const color = new Float32Array(3)
  const hot = new Float32Array(3)
  const ways = Array.from({ length: GLINT_WAYS }, (_, way) => [
    Math.cos(wayOf(way)),
    Math.sin(wayOf(way)),
  ])
  for (let i = 0; i < count; i += 1) {
    const column = i % width
    if (column === 0) yield
    const seam = nearest[i]
    const pane = panes[places[i]]
    if (seam < 0) continue
    const row = Math.floor(i / width)
    const half = seams.half[seam]
    const clear = half > 0 ? clamp(far[i] * GLASS_RESOLUTION * 0.6 + 0.5) : 1
    const alpha = pane ? 1 : 1 - clear
    if (alpha === 0) continue
    const x = (column + 0.5) / GLASS_RESOLUTION + left
    const y = (row + 0.5) / GLASS_RESOLUTION + top
    const toX = (column - seams.x[seam]) / GLASS_RESOLUTION
    const toY = (row - seams.y[seam]) / GLASS_RESOLUTION
    let [red, green, blue] = [0, 0, 0]
    /** Which way it faces for glints, and how much of one it gives. */
    let faceX = 0
    let faceY = 0
    let shine = 0
    let isDim = false
    let glow = 0
    hot.fill(1)
    if (pane) {
      const look = looks[pane.shape - 1]
      const { heart, ramp } = look
      const bulgeX = clamp((x - look.x) / look.across, -1) * look.round
      const bulgeY = clamp((y - look.y) / look.down, -1) * look.round
      const bulge = Math.hypot(bulgeX, bulgeY)
      let light = look.light + gleam[i] - bulge ** 3 * 0.2 - bulgeY * 0.08
      if (heart) {
        const [heartX, heartY, reach, much = 0.4] = heart
        const away = ((x - heartX) ** 2 + (y - heartY) ** 2) / reach ** 2
        light += much * (Math.exp(-away) - 0.42)
      }
      const isDome = look.style === "dome"
      // A bevel takes light from above, and what is polished gathers it below.
      light += isDome
        ? (slopeX[i] * 0.25 + slopeY[i]) * 0.2
        : (-slopeY[i] - slopeX[i] * 0.3) * (facets[i] >= 40 ? 0.15 : 0.06)
      light -= 0.3 * (1 - clamp(far[i] / 6))
      const { offX, offY, right, down } = pane
      const along = x * right + y * down
      const aside = y * right - x * down
      light +=
        (cloudAt(streaks, along * 0.35 + offX, aside * 1.5 + offY) - 0.5) *
          0.11 +
        (cloudAt(broad, x * 1.1 + offX, y * 1.1 + offY) - 0.5) * 0.2
      // Where two facets meet there is a fine bright edge.
      const isEdge =
        facets[i] !== facets[i + 1] || facets[i] !== facets[i + width]
      if (isEdge && !isDome) light += 0.12
      isDim = look.light < 0.2
      colorAt(ramp, light, color)
      ;[red, green, blue] = color
      colorAt(ramp, 1.05, hot)
      faceX = bulgeX * 0.55 + slopeX[i] * 0.75
      faceY = bulgeY * 0.55 + slopeY[i] * 0.75
      shine = look.shine * (isDome ? 0.75 : 0.62) * clear
      glow = look.glow * clamp(light + 0.2) * clear
    }
    if (clear < 1) {
      const around = seams.around[seam]
      const isInside = !around || pane?.shape === around
      const gold =
        around > 0 ? looks[around - 1] : pane && looks[pane.shape - 1]
      // Across the wire, from -1 to 1.
      const across = Math.hypot(toX, toY) / (half || 1)
      const inwards = across * half
      const core = around
        ? smooth(0.3, 0.75, inwards) * (1 - smooth(1.5, 2, inwards))
        : 1 - smooth(0.5, 0.85, across)
      const isGold = isInside && gold && !gold.isPlain && half > 0.7
      const wire = isGold ? core : 0
      const wireX = toX / (half || 1)
      const wireY = toY / (half || 1)
      colorAt(GOLD, 0.5 - wireY * 0.35 - wireX * 0.15, color)
      const lead = 1 - clear
      const put = (from: number, part: number) =>
        from * clear + lead * (DARK[part] + (color[part] - DARK[part]) * wire)
      ;[red, green, blue] = [put(red, 0), put(green, 1), put(blue, 2)]
      if (wire > 0) {
        faceX = faceX * clear + wireX * lead * 1.1
        faceY = faceY * clear + wireY * lead * 1.1
        shine = shine * clear + wire * lead * 0.9
        hot[0] = 1
        hot[1] = 0.9
        hot[2] = 0.6
      }
    }

    const put = (
      picture: number,
      a: number,
      b: number,
      c: number,
      d: number,
    ) => {
      const at = (i + picture * each * width) * 4
      sheet[at] = 255 * clamp(a)
      sheet[at + 1] = 255 * clamp(b)
      sheet[at + 2] = 255 * clamp(c)
      sheet[at + 3] = 255 * d
    }
    put(0, red * alpha, green * alpha, blue * alpha, alpha)
    const glare = isDim ? 0 : clear * alpha * 0.86
    put(
      1,
      (red + (GLARE[0] - red) * glare) * alpha,
      (green + (GLARE[1] - green) * glare) * alpha,
      (blue + (GLARE[2] - blue) * glare) * alpha,
      alpha,
    )
    if (shine > 0) {
      // Light is added where a picture has color but isn't solid.
      ways.forEach(([right, down], way) => {
        const facing = faceX * right + faceY * down
        const much = smooth(0.42, 0.95, facing) * shine
        put(2 + way, hot[0] * much, hot[1] * much, hot[2] * much, 0)
      })
    }
    if (glow > 0) {
      const at =
        ((Math.floor(row / GLOW_BLOCK) + GLOW_EDGE) * glowWidth +
          Math.floor(column / GLOW_BLOCK) +
          GLOW_EDGE) *
        3
      const part = glow / GLOW_BLOCK ** 2
      glowing[at] += red * part
      glowing[at + 1] += green * part
      glowing[at + 2] += blue * part
    }
  }

  for (let pass = 0; pass < 3; pass += 1) {
    for (const step of [3, glowWidth * 3]) {
      const next = new Float32Array(glowing.length)
      for (let i = step * 2; i < glowing.length - step * 2; i += 1) {
        next[i] =
          (glowing[i - step * 2] +
            glowing[i - step] +
            glowing[i] +
            glowing[i + step] +
            glowing[i + step * 2]) /
          5
      }
      glowing = next
    }
    yield
  }
  const glow = new Uint8Array(glowWidth * glowHeight * 4)
  for (let i = 0; i < glowWidth * glowHeight; i += 1) {
    for (let channel = 0; channel < 3; channel += 1) {
      glow[i * 4 + channel] = 255 * clamp(glowing[i * 3 + channel])
    }
  }
  return {
    sheet,
    width,
    height: each * pictures,
    each,
    left,
    top,
    glow,
    glowWidth,
    glowHeight,
  }
}
