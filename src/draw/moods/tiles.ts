import { fan } from "@/src/draw/glass/cuts"
import { scatter } from "@/src/draw/glass/noise"
import { box, ellipse } from "@/src/draw/glass/shapes"
import type { Cutter } from "@/src/draw/glass/sheet"
import { FAR, type Mood } from "./mood"
import { star } from "./shapes"

/** It came down with its own weight, and lies on the roofs of the town now. */
const MOON = { x: 1700, y: 560, r: 330 }

/** From lilac overhead to a pale teal where the sky ends, each from so far down. */
const BANDS: readonly (readonly [from: number, colors: readonly string[]])[] = [
  [-80, ["#7c78d4", "#8480da", "#7674cc"]],
  [190, ["#7f8ce0", "#8694e4", "#7884d8"]],
  [370, ["#76a2e2", "#7eaae6", "#6e9adc"]],
  [530, ["#6cb8de", "#76c0e2", "#64b0d8"]],
  [680, ["#74cede", "#7ed6e0", "#6cc6da"]],
  [810, ["#96e2de", "#a0e8e0", "#8cdcdc"]],
]

/** The wind has drawn all of it out to one side: long panes, and few. */
const cutWind = (cut: Cutter) => {
  for (const [i, [from, colors]] of BANDS.entries()) {
    const edge = (x: number) =>
      from + 54 * Math.sin(x / 430 + i * 1.9) + 22 * Math.sin(x / 190 + i * 0.7)
    const top = Array.from({ length: 33 }, (_, n) => n * 80).flatMap((x) => [
      x,
      edge(x),
    ])
    const wide = 620 + scatter(i, 3) * 260
    cut([...top, FAR.width, FAR.height, 0, FAR.height], {
      colors,
      light: 0.86,
      cut: (x, y) =>
        Math.floor((x + (y - from) * 1.7 + scatter(i, 8) * wide) / wide) + 20,
      inner: 1.4,
      lead: 2.4,
      even: 0.5,
    })
  }
}

/** All of the sky but the moon. */
export const cutNight = (cut: Cutter) => {
  cutWind(cut)
  for (let i = 0; i < 15; i += 1) {
    const x = ((i + 0.2 + 0.6 * scatter(i, 4)) / 15) * FAR.width
    const y = 90 + scatter(i, 9) * 380
    if (Math.hypot(x - MOON.x, y - MOON.y) < MOON.r + 90) continue
    cut(star(x, y, 15 + scatter(i, 6) * 17), {
      colors: ["#fff6d8", "#ffffff"],
      light: 1.2,
      lead: 3,
    })
  }
}

const cutMoon = (cut: Cutter) => {
  const { x, y, r } = MOON
  cut(ellipse(x, y, r + 74, r + 74, 64), {
    colors: ["#a9c8f0", "#b4d2f2"],
    light: 0.92,
    cut: fan(x, y, 7),
    lead: 3,
    inner: 2,
    even: 0.5,
  })
  cut(ellipse(x, y, r, r, 72), {
    colors: ["#faf2e0", "#f4ecdc", "#fdf8ec"],
    light: 1.3,
    cut: (px, py) =>
      Math.floor((px - x + 60 * Math.sin((py - y) / 150)) / 190) + 50,
    lead: 6,
    inner: 2.4,
    even: 0.4,
  })
  // Where it was knocked, on its way down
  for (const [right, down, size] of [
    [-130, -120, 74],
    [70, -190, 42],
    [110, 10, 92],
    [-60, 90, 50],
  ]) {
    cut(ellipse(x + right, y + down, size, size * 0.86, 24), {
      colors: ["#dcd6dc", "#e4dcdc"],
      light: 1.02,
      lead: 3,
    })
  }
}

type Row = Readonly<{
  /** How far down its eaves are, more or less. */
  y: number
  wide: number
  high: number
  seed: number
  colors: readonly string[]
  light: number
  /** One house in so many has a light on. */
  lit: number
}>

const WARM = ["#ffc45e", "#ffd488", "#ffb04a"]

/** A row of houses, all one dark shape against the sky: gables, and a spire now and then. */
const houses = (
  cut: Cutter,
  { y, wide, high, seed, colors, light, lit }: Row,
) => {
  const line: number[] = []
  const lamps: number[][] = []
  for (let x = -60, i = 0; x < FAR.width + 60; i += 1) {
    const own = wide * (0.7 + 0.7 * scatter(i, seed))
    const eaves = y + (scatter(i, seed + 1) - 0.5) * high
    const kind = scatter(i, seed + 2)
    const to = x + own
    if (kind < 0.24) {
      // A tower under a spire, that stands out over all
      const [a, b] = [x + own * 0.3, x + own * 0.7]
      const top = eaves - high * 1.5
      line.push(x, eaves, a, eaves, a, top, a - own * 0.07, top)
      line.push((a + b) / 2, top - own * 0.95, b + own * 0.07, top, b, top)
      line.push(b, eaves, to, eaves)
      lamps.push([(a + b) / 2, top + own * 0.34, own * 0.1])
    } else if (kind < 0.72) {
      line.push(x, eaves, x + own / 2, eaves - own * 0.52, to, eaves)
      lamps.push([x + own / 2, eaves + own * 0.06, own * 0.09])
    } else {
      // A long roof with a chimney
      const top = eaves - own * 0.3
      const at = x + own * 0.62
      line.push(x, eaves, x + own * 0.2, top, at, top, at, top - own * 0.2)
      line.push(at + own * 0.13, top - own * 0.2, at + own * 0.13, top)
      line.push(x + own * 0.84, top, to, eaves)
      lamps.push([x + own * 0.36, eaves + own * 0.08, own * 0.08])
    }
    x = to
  }
  cut([...line, FAR.width + 300, FAR.height + 300, -300, FAR.height + 300], {
    colors,
    light,
    cut: (x, py) =>
      Math.floor((x + scatter(Math.floor(py / 400), seed) * 300) / 420) +
      Math.floor(py / 400) * 50 +
      60,
    inner: 1.4,
    lead: 3,
  })
  for (const [i, [x, py, size]] of lamps.entries()) {
    if (i % lit !== seed % lit) continue
    cut(box(x - size, py, size * 2, size * 2.7), {
      colors: WARM,
      light: 1,
      lead: 3.4,
    })
  }
}

/**
 * Out on the roofs, in a night as bright as snow: nothing over them, and a town below that
 * goes on for miles. What is near is dark against it.
 */
export const tiles: Mood = {
  wall: ["#4c6ea8", "#5478b0", "#466699"],
  column: ["#5c84b4", "#6690be", "#527aa8"],
  niche: ["#3f5c94", "#48669e"],
  deep: ["#1c2450", "#222b5a"],
  stone: ["#232c5c", "#283264", "#1f2754"],
  rim: ["#8f9cd0", "#9aa8d8", "#8490c6"],
  deck: ["#5a6a9c", "#6474a6"],
  prop: ["#2f3c72", "#36447c", "#293566"],
  trinket: ["#c98a5a", "#5f9ab8", "#a884b4", "#7c94c8"],
  way: ["#f0d8a0", "#e8cc94", "#f4e0b0"],
  light: 0.28,
  outline: "round",
  nave: "arcade",
  edge: "eaves",
  furniture: ["barrels", "clock", "statue", "stairs"],
  weather: "clouds",
  // Any brighter in a fight, and foes stand out less: `npm run clear fight-4` tells.
  outsideLight: { fight: 0.14, won: 1.06 },
  sky(cut) {
    cutNight(cut)
    cutMoon(cut)
  },
  land(cut) {
    houses(cut, {
      y: 830,
      wide: 120,
      high: 50,
      seed: 7,
      colors: ["#5f9cc4", "#68a4ca", "#5896be"],
      light: 0.66,
      lit: 9,
    })
    houses(cut, {
      y: 930,
      wide: 210,
      high: 90,
      seed: 22,
      colors: ["#3a7ca0", "#4084a8", "#347296"],
      light: 0.56,
      lit: 4,
    })
    houses(cut, {
      y: 1070,
      wide: 330,
      high: 90,
      seed: 41,
      colors: ["#1f4a68", "#245270", "#1b425e"],
      light: 0.46,
      lit: 2,
    })
  },
}
