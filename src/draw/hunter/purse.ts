import type { Foe } from "@/src/sim/foes/foe"
import { along, line, ring } from "../glass/brush"
import type { Glass, Shape } from "../glass/paintPart"
import { limb } from "../glass/shapes"

/*
 * What the hunter has in it, and how much of that is to be seen. Its seam gives way, and
 * the gold of the family looks out.
 */

/** It is half full with so much. It never bursts: it is well made. */
const HALF = 500

/** How full it is, from 0 to 1. */
export const fullnessOf = ({ hoard }: Foe): number =>
  hoard ? hoard.gold / (hoard.gold + HALF) : 0

const GOLDS = ["#ffc42e", "#ffdc62", "#f5a628"]
const coinAt = (x: number, y: number, r: number, i: number): Shape => ({
  points: ring(x, y, r, r * 0.94).slice(0, 24),
  colors: [GOLDS[i % 3]],
  light: 1.55,
  outer: 3.6,
  painted: {
    deep: "#a04a1c",
    high: "#fffbd0",
    round: 6,
    strokes: [line(ring(x, y, r * 0.56, r * 0.52), 2, { width: [1.9] })],
  },
})

/** How wide the gap is at its widest, to each side, and how long. */
const GAPS = {
  little: [17, 112],
  some: [29, 128],
  much: [41, 142],
} as const

/** How far to the side the edge of a gap is, at this part of its height. */
const ajar = (wide: number, part: number) =>
  wide * Math.sin(Math.PI * part ** 1.25) ** 0.8

/** The gap in its seam from its neck at 0, 0, and the coins that press out of it. */
const gap = ([wide, tall]: readonly [number, number]): Glass => {
  const parts = [0.06, 0.2, 0.36, 0.52, 0.68, 0.82, 0.94]
  const right = parts.flatMap((part) => [ajar(wide, part), part * tall])
  const left = parts
    .toReversed()
    .flatMap((part) => [-ajar(wide, part), part * tall])
  const edge = [0, -2, ...right, 0, tall + 4, ...left]
  const coins: Shape[] = []
  for (let y = tall * 0.17, row = 0; y < tall * 0.94; y += 17, row += 1) {
    const room = ajar(wide, y / tall) - 6
    const count = Math.max(1, Math.round((room * 2) / 23))
    for (let i = 0; i < count; i += 1) {
      const x = count === 1 ? 0 : ((i / (count - 1)) * 2 - 1) * (room - 9)
      const r = Math.min(14, Math.max(8, room * 0.9))
      coins.push(coinAt(x, y + ((i + row) % 2) * 5, r, row + i * 2))
    }
  }
  return [
    {
      points: edge,
      colors: ["#a8481c"],
      light: 0.9,
      outer: 7,
      painted: { deep: "#3a0c38", high: "#ffb040", round: 10 },
    },
    ...coins,
  ]
}

/** From one heir, from a few, and from a whole family. */
export const BELLIES = {
  little: gap(GAPS.little),
  some: gap(GAPS.some),
  much: gap(GAPS.much),
}
export const bellyOf = (foe: Foe): keyof typeof BELLIES | undefined => {
  const full = fullnessOf(foe)
  if (full === 0) return undefined
  return full < 0.35 ? "little" : full < 0.68 ? "some" : "much"
}

/** How far apart its hands have to be, to hold that. */
export const handsApart = (foe: Foe): number => {
  const gap = bellyOf(foe)
  return gap ? GAPS[gap][0] * 0.9 : 0
}

/** The cords across its seam, which were never meant for so much. */
const lace = ([wide, tall]: readonly [number, number]): Glass =>
  [0.3, 0.5, 0.7].map((part, i) => {
    const half = ajar(wide, part) + 11
    const way = i % 2 ? -1 : 1
    const points = [-half, part * tall - way * 7, half, part * tall + way * 7]
    return {
      points: limb(points, [4.6, 4.6]),
      colors: ["#e2a22e"],
      light: 1.35,
      outer: 3.6,
      painted: {
        deep: "#7a3a3c",
        high: "#fff0a0",
        strokes: along(points, 8, (x, y) =>
          line([x - 2, y - 5, x + 3, y + 5], 2, { strength: 0.6 }),
        ),
      },
    }
  })
export const LACES = {
  little: lace(GAPS.little),
  some: lace(GAPS.some),
  much: lace(GAPS.much),
}
/** They give way whenever it opens itself wide. */
export const lacesOf = (foe: Foe) =>
  foe.mood === "strike" && foe.attack === "rain" ? undefined : bellyOf(foe)
