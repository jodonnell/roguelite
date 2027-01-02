import { Container, Graphics, type PointData } from "pixi.js"
import { clamp01, smooth } from "@/src/draw/between"
import { line, wash } from "@/src/draw/glass/brush"
import type { Glass } from "@/src/draw/glass/paintPart"
import { createPart, preloadGlass } from "@/src/draw/glass/part"
import { ellipse } from "@/src/draw/glass/shapes"

/*
 * As a feather is paid for, a rose window opens behind it, in the colors of its branch.
 * Petal by petal the light goes around it, and then it fades into the night.
 */

/** For so many seconds it is seen. */
export const ROSE_SECONDS = 1.5
const FADES_FROM = 0.95
const PETALS = 12
/** Each petal opens so much later than the one before it, and takes so long. */
const APART = 0.022
const OPENS = 0.26
const BEAMS = { count: 6, from: 130, to: 640, wide: 0.15, parts: 9 }

type Colors = readonly [deep: string, middle: string, high: string]

/** A petal that points to the right, in pale glass that takes the color of its branch. */
const petalOf = (from: number, to: number): Glass => {
  const half = (Math.PI / PETALS) * 0.97
  const at = (far: number, aside: number) => [
    Math.cos(aside) * far,
    Math.sin(aside) * far,
  ]
  const shoulder = from + (to - from) * 0.72
  return [
    {
      points: [
        ...at(from, -half),
        ...at(shoulder, -half),
        ...at(to * 0.97, -half * 0.45),
        ...at(to, 0),
        ...at(to * 0.97, half * 0.45),
        ...at(shoulder, half),
        ...at(from, half),
      ],
      colors: ["#f4f0ff"],
      light: 1.15,
      outer: 5,
      painted: {
        deep: "#7a6ab0",
        high: "#ffffff",
        round: 20,
        depth: 0.7,
        grain: 0,
        strokes: [
          wash([from, 0, from + (to - from) * 0.5, 0], 26, 0.4),
          line([from + 10, 0, to - 26, 0], 3, { strength: 0.5 }),
          line([shoulder, -half * shoulder * 0.55, to - 14, -6], 4, {
            paint: "light",
          }),
        ],
      },
    },
  ]
}
/** From the feather outwards. `paint` says which colors take turns. */
const RINGS = [
  { glass: petalOf(122, 216), turn: 0.5, paint: [1, 2] },
  { glass: petalOf(66, 136), turn: 0, paint: [2, 0] },
] as const
const bead: Glass = [
  {
    points: ellipse(0, 0, 12, 12, 14),
    colors: ["#ffd45e"],
    light: 1.3,
    outer: 5,
    painted: { deep: "#b8641e", high: "#fff6c8", round: 9 },
  },
]
const BEAD_AT = 200

/** A little too far, and back again. */
const spring = (part: number) => {
  const left = 1 - part
  return 1 - left ** 3 + 0.9 * part * left ** 2
}

export const createRose = () => {
  preloadGlass([...RINGS.map(({ glass }) => glass), bead])
  const wayOf = (i: number) => (i / PETALS) * Math.PI * 2 - Math.PI / 2
  const numbers = Array.from({ length: PETALS }, (_, i) => i)
  const petals = RINGS.flatMap(({ glass, turn, paint }) =>
    numbers.map((i) => {
      const { view } = createPart(glass)
      view.rotation = wayOf(i + turn)
      return { view, opens: i, color: paint[i % 2] }
    }),
  )
  const beads = numbers.map((i) => {
    const { view } = createPart(bead)
    const way = wayOf(i)
    view.position.set(Math.cos(way) * BEAD_AT, Math.sin(way) * BEAD_AT)
    return { view, opens: i + 3 }
  })
  const view = new Container({
    children: [...petals, ...beads].map((one) => one.view),
    visible: false,
  })
  const beams = new Graphics()
  beams.blendMode = "add"

  /** Light that falls in through a window: wide, and softer the farther it gets. */
  const drawBeams = (age: number, color: string) => {
    const part = clamp01(age / FADES_FROM)
    const far = BEAMS.from + (BEAMS.to - BEAMS.from) * spring(part)
    const alpha = 0.2 * smooth(age / 0.12) * (1 - smooth(part))
    for (let i = 0; i < BEAMS.count; i += 1) {
      const way = ((i + 0.5) / BEAMS.count) * Math.PI * 2 + age * 0.12
      for (let step = 1; step <= BEAMS.parts; step += 1) {
        const reach = BEAMS.from + ((far - BEAMS.from) * step) / BEAMS.parts
        // The long ones are slim, and lie within the short ones.
        const wide = BEAMS.wide * (1.25 - (step / BEAMS.parts) * 0.75)
        beams.poly([
          Math.cos(way - wide) * 50,
          Math.sin(way - wide) * 50,
          Math.cos(way - wide) * reach,
          Math.sin(way - wide) * reach,
          Math.cos(way + wide) * reach,
          Math.sin(way + wide) * reach,
          Math.cos(way + wide) * 50,
          Math.sin(way + wide) * 50,
        ])
        beams.fill({ color, alpha: alpha / 2.5 })
      }
    }
  }

  return {
    /** The glass of it goes behind the hen, and its light over all feathers. */
    view,
    beams,
    draw(at: PointData, age: number, big: number, colors: Colors) {
      beams.clear()
      view.visible = age < ROSE_SECONDS
      if (!view.visible) return
      const fading = smooth((age - FADES_FROM) / (ROSE_SECONDS - FADES_FROM))
      view.alpha = 1 - fading
      for (const one of [view, beams]) {
        one.position.copyFrom(at)
        one.scale.set(big * (1 + 0.1 * fading))
      }
      view.rotation = age * 0.16
      for (const one of [...petals, ...beads]) {
        one.view.scale.set(spring(clamp01((age - one.opens * APART) / OPENS)))
      }
      for (const petal of petals) petal.view.tint = colors[petal.color]
      drawBeams(age, colors[2])
    },
  }
}
