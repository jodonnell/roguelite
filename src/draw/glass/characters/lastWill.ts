import { bricks } from "../cuts"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, level, range, slab, upright } from "./tools"

const WOOD = ["#5a3a62", "#664470", "#523458"]
const PAPERS = ["#b89a80", "#a88a84", "#c0a48a"]
const RIBBONS = ["#8a4088", "#4a5aa0", "#8a6a3c"]
const SHELF = { from: 1, to: 7.1, top: 2.2, wide: 1.22, high: 1.5 }

/** Pigeonholes up to the roof, and in nearly each of them what somebody wanted. */
const shelves = (cut: Cutter, isLeft: boolean) => {
  const across = (from: number, to: number): [number, number] =>
    isLeft ? [from, to] : [32 - to, 32 - from]
  const { from, to, top, wide, high } = SHELF
  const [left, right] = across(from, to)
  slab(cut, [left, top - 0.6, right, 16], {
    colors: WOOD,
    light: 0.42,
    unlit: 0.68,
    cut: upright(90),
    inner: 2,
  })
  for (const row of range(0, 8)) {
    for (const column of range(0, 4)) {
      const y = top + row * high
      const near = from + 0.12 + column * (wide - 0.02)
      const [a, b] = across(near, near + wide - 0.2)
      slab(cut, [a, y, b, y + high - 0.22], {
        colors: ["#1c1434", "#22183c"],
        light: 0.36,
        unlit: 0.5,
        lead: 4,
      })
      const which = (row * 7 + column * 5 + (isLeft ? 0 : 3)) % 6
      const [x, floor] = [(a + b) / 2, y + high - 0.24]
      if (which === 0) continue
      if (which < 3) {
        // Some are rolled up, and seen from their ends.
        for (const [aside, up] of [
          [-0.24, 0.22],
          [0.24, 0.22],
          [0, 0.6],
        ].slice(which === 1 ? 0 : 1)) {
          const [cx, cy] = [at(x + aside), at(floor - up)]
          cut(ellipse(cx, cy, 13, 13), {
            colors: PAPERS,
            light: 0.42,
            unlit: 0.66,
            lead: 3.6,
          })
          cut(ellipse(cx, cy, 5, 5), {
            colors: ["#3a2444"],
            light: 0.4,
            lead: 2,
          })
        }
        continue
      }
      const tall = 0.5 + ((which * 3 + row) % 3) * 0.2
      slab(cut, [a + 0.1, floor - tall, b - 0.1, floor], {
        colors: PAPERS,
        light: 0.4,
        unlit: 0.64,
        cut: level(13),
        inner: 1.6,
        lead: 3.6,
      })
      slab(cut, [x - 0.09, floor - tall, x + 0.09, floor], {
        colors: [RIBBONS[which % 3]],
        light: 0.46,
        unlit: 0.7,
        lead: 3,
      })
    }
  }
}

/** Where the last will of everybody lies, and is read out if anyone comes to hear it. */
export const lastWill: Character = {
  hues: {
    wall: ["#33284e", "#3a2e58", "#2e2448", "#40345e"],
    column: ["#6a5488", "#765e94"],
    niche: ["#4e3e6e", "#564678"],
    deep: ["#1e1634", "#241a3c"],
  },
  stoneCut: bricks(120, 60, 4),
  isEven: true,
  hasNave: false,
  hasRoses: false,
  back(cut) {
    shelves(cut, true)
    shelves(cut, false)
  },
}
