import { CanvasSource, Rectangle, Texture } from "pixi.js"

/*
 * What a blow leaves in the glass of a foe, for a moment: each way to hit has a break of
 * its own. They are painted once, in white with lead around it, and tinted as they are
 * shown. The blow lands at 0, 0 and goes to the right. About 140 are as large as a foe.
 */

const LEAD = "#0d0817"
const RESOLUTION = 1.5
/** Each has this much room, around its 0, 0. */
const HALF = 80
const SIZE = HALF * 2
const COLUMNS = 6
const FULL = Math.PI * 2

type Brush = Readonly<{
  /** An open break along these points, thick in its first part and thin at its end. */
  rift: (points: readonly number[], thick: number) => void
  /** A piece of bright glass. */
  pane: (points: readonly number[]) => void
  /** Something has gone through here: dark, with a bright rim. */
  hole: (points: readonly number[]) => void
}>
type Mark = (brush: Brush) => void

const ring = (x: number, y: number, far: number, count = 7, from = 0.3) =>
  Array.from({ length: count }, (_, i) => {
    const way = from + (i / count) * FULL
    return [x + Math.cos(way) * far, y + Math.sin(way) * far]
  }).flat()

/** Breaks that run out from a place, long and short by turns, each with a bend. */
const rays = (
  { rift }: Brush,
  ways: readonly number[],
  { from = 8, long = 60, short = 36, thick = 8, x = 0, y = 0 } = {},
) => {
  for (const [i, way] of ways.entries()) {
    const far = i % 2 ? short : long
    const at = (part: number, aside: number) => [
      x + Math.cos(way + aside) * (from + (far - from) * part),
      y + Math.sin(way + aside) * (from + (far - from) * part),
    ]
    const bend = i % 2 ? 0.13 : -0.13
    rift([...at(0, 0), ...at(0.5, bend), ...at(1, 0)], thick)
  }
}

const around = (count: number, from = 0.2) =>
  Array.from({ length: count }, (_, i) => from + (i / count) * FULL)

const paints = {
  /** A sword: one clean slash. */
  cut({ pane }) {
    pane([-62, -58, -14, -22, 24, 12, 64, 58, 14, 22, -24, -8])
  },
  /** The third blow of a guard: the slash goes all through, and the glass splits. */
  split(brush) {
    brush.pane([-6, -78, 10, -30, 4, 0, 14, 34, 4, 78, -8, 36, -12, 2, -8, -32])
    rays(brush, [-0.7, 0.1, 0.8, 2.5, 3.3, 3.9], { from: 12, thick: 9 })
  },
  /** The tip of a blade: a small hole, and out at the back. */
  pierce(brush) {
    brush.pane([0, -6, 78, 0, 0, 6])
    brush.pane([2, -9, 52, -25, 8, -2])
    brush.pane([2, 9, 52, 25, 8, 2])
    brush.hole(ring(0, 0, 11, 6))
  },
  /** A lance: the same, but nobody would call it small. */
  spike(brush) {
    brush.pane([-10, -24, 78, 0, -10, 24, 4, 0])
    rays(brush, [-2.2, -0.95, 0.95, 2.2], { from: 22, long: 64, thick: 11 })
  },
  /** Two knives: two nicks side by side. */
  nicks({ pane }) {
    pane([-54, -62, 10, -40, 62, 6, 0, -22])
    pane([-54, -14, 6, 10, 54, 58, -6, 30])
  },
  /** Something heavy: a web, as where a stone hits a window. */
  web(brush) {
    const ways = around(9)
    rays(brush, ways, { from: 14, long: 76, short: 54, thick: 10 })
    for (const [far, gap] of [
      [30, 2],
      [52, 1],
    ])
      for (const [i, way] of ways.entries()) {
        if (i % 3 === gap) continue
        const next = way + FULL / ways.length
        brush.rift(
          [
            Math.cos(way) * far,
            Math.sin(way) * far,
            Math.cos(next) * far,
            Math.sin(next) * far,
          ],
          5,
        )
      }
    brush.hole(ring(0, 0, 13))
  },
  /** A shoe of iron, with its nails. */
  hoof(brush) {
    const arc = (far: number, turned = false) => {
      const ways = Array.from({ length: 9 }, (_, i) => -2.35 + (i / 8) * 4.7)
      return (turned ? ways.reverse() : ways).flatMap((way) => [
        Math.cos(way) * far,
        Math.sin(way) * far * 1.12,
      ])
    }
    brush.pane([...arc(50), ...arc(27, true)])
    for (const way of [-1.7, -0.95, 0, 0.95, 1.7])
      brush.hole(ring(Math.cos(way) * 38, Math.sin(way) * 43, 4, 4))
    rays(brush, [-0.5, 0.5], { from: 54, long: 78, short: 78, thick: 8 })
  },
  /** A key fits anywhere, if one is strong enough. */
  keyhole(brush) {
    brush.hole([...ring(0, -14, 20, 9, 1.95).slice(0, 18), 17, 38, -17, 38])
    rays(brush, [-2.5, -0.6, 0.5, 2.6], { from: 30, long: 66, thick: 8 })
  },
  /** What is whirled on a chain. */
  lash({ rift }) {
    rift([62, -30, 26, 20, -22, 26, -44, -6, -22, -34, 2, -22, 0, -4], 13)
  },
  claws({ pane }) {
    for (const [x, y] of [
      [-22, -14],
      [0, 0],
      [22, 14],
    ])
      pane([x + 26, y - 56, x + 18, y - 8, x - 18, y + 46, x + 2, y - 8])
  },
  /** The knots of a net. */
  mesh({ rift, pane }) {
    for (const at of [-34, 0, 34]) {
      rift([at - 44, at * 0.4 - 50, at + 44, at * 0.4 + 50], 5)
      rift([at + 44, -at * 0.4 - 50, at - 44, -at * 0.4 + 50], 5)
    }
    for (const [x, y] of [
      [0, 0],
      [-20, -20],
      [20, -20],
      [0, 38],
      [0, -38],
    ])
      pane(ring(x, y, 6, 4, 0))
  },
  /** Two rows of teeth. */
  bite({ pane }) {
    for (const up of [-1, 1])
      for (let i = -2; i <= 2; i += 1) {
        const y = up * (44 - Math.abs(i) * 7)
        const x = i * 19
        pane([x - 9, y, x + 9, y, x + 1, y - up * (26 - Math.abs(i) * 3)])
      }
  },
  /** What sounds goes on through the glass. */
  hum({ rift }) {
    for (const [far, thick] of [
      [22, 11],
      [44, 9],
      [66, 7],
    ]) {
      const arc = (side: number) =>
        [0, 0.35, 0.7, 1].flatMap((way) => [
          Math.cos(way) * far - 10,
          Math.sin(way) * far * side,
        ])
      rift(arc(-1), thick)
      rift(arc(1), thick)
    }
  },
  strings({ pane }) {
    for (const [i, y] of [-33, -11, 11, 33].entries()) {
      const x = (i % 2) * 14 - 7
      pane([x - 56, y + 6, x - 6, y - 7, x + 58, y - 8, x + 4, y + 2])
    }
  },
  beak({ pane, hole }) {
    pane([-10, -44, 62, 0, -10, 44, 22, 0])
    hole(ring(68, 0, 7, 4, 0))
  },
  /** Light opens like a flower where it lands. */
  bloom({ pane, hole }) {
    for (const way of around(5, -0.3)) {
      const at = (far: number, aside: number) => [
        Math.cos(way + aside) * far,
        Math.sin(way + aside) * far,
      ]
      pane([
        ...at(14, 0),
        ...at(40, -0.42),
        ...at(60, -0.2),
        ...at(60, 0.2),
        ...at(40, 0.42),
      ])
    }
    hole(ring(0, 0, 9, 6))
  },
  /** Flat, and wet. */
  slap({ pane }) {
    pane([-16, -62, 12, -40, 22, 0, 12, 40, -16, 62, -2, 30, 4, 0, -2, -30])
    for (const [x, y] of [
      [40, -34],
      [54, 2],
      [38, 34],
    ])
      pane([x - 8, y * 0.9, x + 2, y - 6, x + 14, y * 1.1, x + 2, y + 6])
  },
  /** Something round and heavy: a dent. */
  dent(brush) {
    const edge = (far: number) => ring(0, 0, far, 12)
    const [out, inner] = [edge(46), edge(33)]
    for (let i = 0; i < 12; i += 1) {
      if (i % 4 === 3) continue
      const next = (i + 1) % 12
      brush.pane([
        out[i * 2],
        out[i * 2 + 1],
        out[next * 2],
        out[next * 2 + 1],
        inner[next * 2],
        inner[next * 2 + 1],
        inner[i * 2],
        inner[i * 2 + 1],
      ])
    }
    rays(brush, [-0.6, 0, 0.6], { from: 52, long: 74, thick: 8 })
  },
  /** The edge of something square. */
  corner(brush) {
    brush.pane([-30, -46, 34, -46, 34, 46, -30, 46, -30, 33, 20, 33, 20, -33])
    rays(brush, [-0.85, 0, 0.85], { from: 46, long: 78, short: 66, thick: 9 })
  },
  /** What has rolled over it. */
  roll({ pane }) {
    for (const x of [-42, -14, 14, 42])
      pane([x - 2, -50, x + 12, -46, x + 2, 50, x - 12, 46])
  },
  /** Three pricks. */
  sting(brush) {
    for (const [x, y, way] of [
      [-18, -12, 3.6],
      [16, -18, 5.2],
      [2, 18, 1.5],
    ]) {
      brush.pane(ring(x, y, 10, 6))
      brush.hole(ring(x, y, 4, 4))
      rays(brush, [way], { from: 13, long: 32, thick: 7, x, y })
    }
  },
  /** One thread over another. */
  stitch({ pane }) {
    for (const x of [-34, 0, 34]) {
      pane([x - 14, -24, x - 7, -27, x + 14, 24, x + 7, 27])
      pane([x + 14, -24, x + 7, -27, x - 14, 24, x - 7, 27])
    }
  },
  /** Nothing that one would know again. */
  chip(brush) {
    rays(brush, [-2.1, -0.5, 0.6, 2.4], { from: 4, long: 40, short: 28 })
  },
} satisfies Record<string, Mark>

export type MarkName = keyof typeof paints

const brushOn = (context: CanvasRenderingContext2D): Brush => {
  const fill = (
    points: readonly number[],
    color: string,
    edge: string,
    wide = 6,
  ) => {
    context.beginPath()
    for (let i = 0; i < points.length; i += 2)
      context.lineTo(points[i], points[i + 1])
    context.closePath()
    context.lineJoin = "round"
    context.strokeStyle = edge
    context.lineWidth = wide
    context.stroke()
    context.fillStyle = color
    context.fill()
  }
  const pane: Brush["pane"] = (points) => fill(points, "#ffffff", LEAD)
  return {
    pane,
    hole(points) {
      fill(points, LEAD, LEAD, 13)
      fill(points, LEAD, "#ffffff", 7)
    },
    rift(points, thick) {
      const count = points.length / 2
      const sides: [number[], number[]] = [[], []]
      for (let i = 0; i < count; i += 1) {
        const [a, b] = [Math.max(0, i - 1), Math.min(count - 1, i + 1)]
        const x = points[b * 2] - points[a * 2]
        const y = points[b * 2 + 1] - points[a * 2 + 1]
        const wide = ((1 - i / (count - 1)) * thick) / 2 / Math.hypot(x, y)
        const [atX, atY] = [points[i * 2], points[i * 2 + 1]]
        sides[0].push(atX - y * wide, atY + x * wide)
        sides[1].unshift(atX + y * wide, atY - x * wide)
      }
      pane(sides.flat())
    },
  }
}

type MarkSheet = Readonly<Record<MarkName, Texture>>

const paintSheet = (): MarkSheet => {
  const names = Object.keys(paints) as MarkName[]
  const canvas = document.createElement("canvas")
  canvas.width = COLUMNS * SIZE * RESOLUTION
  canvas.height = Math.ceil(names.length / COLUMNS) * SIZE * RESOLUTION
  const context = canvas.getContext("2d")
  const source = new CanvasSource({
    resource: canvas,
    resolution: RESOLUTION,
    autoGenerateMipmaps: true,
  })
  const made = {} as Record<MarkName, Texture>
  for (const [i, name] of names.entries()) {
    const x = (i % COLUMNS) * SIZE
    const y = Math.floor(i / COLUMNS) * SIZE
    if (context) {
      context.save()
      context.scale(RESOLUTION, RESOLUTION)
      context.beginPath()
      context.rect(x + 1, y + 1, SIZE - 2, SIZE - 2)
      context.clip()
      context.translate(x + HALF, y + HALF)
      paints[name](brushOn(context))
      context.restore()
    }
    const frame = new Rectangle(x, y, SIZE, SIZE)
    made[name] = new Texture({ source, frame })
  }
  return made
}

let sheet: MarkSheet | null = null

/** It is painted once, before the first fight. */
export const markSheet = (): MarkSheet => (sheet ??= paintSheet())
