import { bricks, fan, strips } from "@/src/draw/glass/cuts"
import { box, ellipse } from "@/src/draw/glass/shapes"
import type { Plate } from "../plate"
import { PANEL_GLASS } from "../wall"
import { cutWord } from "./name"

/** Where the clapper strikes, and the light begins. */
export const STRUCK = { x: 960, y: 800 }
/** Below this is the wall that the choices are written on. */
export const PARAPET = 886

/** The sky, from the outside to the bell: blue night, and it is warm near by. */
const SKY: readonly (readonly [number, readonly string[], number])[] = [
  [1400, ["#22307e", "#2a2c78", "#1f3f86", "#33307e"], 0.5],
  [1090, ["#3d3f9e", "#4a3f9a", "#345a9e"], 0.66],
  [930, ["#6a429e", "#7a4a9e", "#54489e"], 0.8],
  [790, ["#c0589a", "#cc5c94", "#a454a0"], 0.92],
  [660, ["#ee7486", "#f0866e", "#dc6a8a"], 1.02],
  [540, ["#ffa85c", "#ff9660", "#ffba54"], 1.12],
  [400, ["#ffd070", "#ffc25a"], 1.25],
]

/** A ring of the sky. What lies under the next one isn't cut, as that takes time. */
const ringOf = (size: number, inner: number) => {
  const outside = ellipse(STRUCK.x, STRUCK.y, size, size, 72)
  if (inner === 0) return outside
  const inside = ellipse(STRUCK.x, STRUCK.y, inner - 4, 4 - inner, 72)
  return [...outside, ...outside.slice(0, 2), ...inside, ...inside.slice(0, 2)]
}

/** Half as wide as the bell is, from its shoulders to its lip. */
const SIDE: readonly (readonly [number, number])[] = [
  [34, 120],
  [52, 214],
  [92, 286],
  [170, 332],
  [300, 358],
  [430, 388],
  [550, 436],
  [640, 502],
  [710, 578],
  [764, 628],
  [790, 622],
]
/** Half of its width at each height. It is asked for with every pixel. */
const WIDTHS = Float64Array.from({ length: 791 }, (_, y) => {
  const next = SIDE.findIndex(([at]) => at >= y)
  const i = Math.max(1, next)
  const [[y1, x1], [y2, x2]] = [SIDE[i - 1], SIDE[i]]
  return x1 + ((y - y1) / (y2 - y1)) * (x2 - x1)
})
const sideAt = (y: number) => WIDTHS[Math.max(0, Math.min(790, y | 0))]

/** What is between two heights of the bell, bent as anything round is. */
export const bandOf = (from: number, to: number, out = 0) => {
  const points: number[] = []
  const heights = [from, ...SIDE.map(([y]) => y), to]
    .filter((y) => y >= from && y <= to)
    .toSorted((a, b) => a - b)
  const bend = (y: number, part: number) =>
    y + Math.cos((part * Math.PI) / 2) * (y / 790) * 34
  for (const y of heights) points.push(960 + sideAt(y) + out, y)
  for (let i = 1; i < 16; i += 1) {
    const part = 1 - i / 8
    points.push(960 + part * (sideAt(to) + out), bend(to, part))
  }
  for (const y of heights.toReversed()) points.push(960 - sideAt(y) - out, y)
  for (let i = 1; i < 16; i += 1) {
    const part = i / 8 - 1
    points.push(960 + part * (sideAt(from) + out), bend(from, part))
  }
  return points
}

const STEPS = 512
/** Panes that run down the bell, narrower towards its sides. */
const staves = (count: number, high: number) => {
  // Worked out before, as it is asked for with every pixel
  const known = Uint8Array.from({ length: STEPS * 2 + 1 }, (_, i) =>
    Math.min(
      count - 1,
      Math.floor((Math.asin(i / STEPS - 1) / Math.PI + 0.5) * count),
    ),
  )
  return (x: number, y: number) => {
    const part = ((x - 960) / sideAt(y)) * STEPS + STEPS
    const stave = known[part < 0 ? 0 : part > STEPS * 2 ? STEPS * 2 : part | 0]
    return Math.floor(y / high + (stave & 1) * 0.5) * 64 + stave + 64
  }
}
/** Light falls on it from the upper right. */
const lightOn = (base: number) => (x: number, y: number) =>
  base * (1 + 0.36 * ((x - 960) / 600) - 0.2 * (y / 800))

const GOLD = ["#ffc845", "#f5ae32", "#ffd870", "#e39a35"]

/** One bell as large as the sky, and the light that goes out from it as it is struck. */
export const bellTitle: Plate = {
  sun: { x: 960, y: -900 },
  draw(on) {
    const sky = on("sky")
    SKY.forEach(([size, colors, light], i) =>
      sky(ringOf(size, SKY[i + 1]?.[0] ?? 0), {
        colors,
        light,
        unlit: 0.22,
        cut: fan(STRUCK.x, STRUCK.y, 44 - i * 4),
        shines: i > 4,
        lead: 6,
      }),
    )

    const gold = on("gold")
    const band = (from: number, to: number, count: number, out = 0) =>
      gold(bandOf(from, to, out), {
        colors: GOLD,
        light: lightOn(0.9),
        unlit: 0.42,
        cut: staves(count, 4000),
        lead: 7,
      })
    // The loops that it hangs by, and the beam that holds them
    for (const side of [-1, 0, 1]) {
      const x = 960 + side * 74
      gold(ellipse(x, 30, 46, 54), { colors: GOLD, light: 0.8, unlit: 0.4 })
      on("sky")(ellipse(x, 30, 20, 30), {
        colors: ["#8a4a92"],
        light: 0.6,
        unlit: 0.22,
      })
    }
    on("wall")(box(0, -20, 1920, 44), {
      colors: ["#6a3f5a", "#7a4a5a", "#5c3a62"],
      light: 0.6,
      unlit: 0.5,
      cut: bricks(300, 4000),
      lead: 8,
    })

    // The dark inside of it is seen below its lip.
    on("sky")(ellipse(960, 792, 600, 44, 48), {
      colors: ["#ffb04a", "#ffd070"],
      light: 1,
      unlit: 0.3,
      cut: strips(0, 90),
      shines: true,
    })
    on("bell")(bandOf(34, 790), {
      colors: ["#2f6f9e", "#2a8a96", "#3a5aa0", "#35509a", "#287a8a"],
      light: lightOn(0.66),
      unlit: 0.4,
      cut: staves(13, 150),
      lead: 9,
      inner: 3.2,
    })
    // What the name lies on is darker, and calm.
    on("bell")(bandOf(146, 668), {
      colors: ["#2c2a74", "#34307e", "#28306f"],
      light: lightOn(0.5),
      unlit: 0.55,
      cut: staves(7, 262),
      inner: 2.2,
      lead: 7,
    })
    band(118, 146, 15, 6)
    band(668, 704, 21, 6)
    band(756, 790, 25, 10)

    const name = on("name")
    cutWord(name, "The", { x: 960, y: 254, size: 128 })
    cutWord(name, "Glass", { x: 960, y: 444, size: 282 })
    cutWord(name, "Belfry", { x: 960, y: 636, size: 290 })

    on("wall")(box(0, PARAPET, 1920, 1080 - PARAPET), PANEL_GLASS)
    gold(box(0, PARAPET - 12, 1920, 22), {
      colors: GOLD,
      light: 0.9,
      unlit: 0.42,
      cut: strips(0, 120),
      lead: 7,
    })
  },
}
