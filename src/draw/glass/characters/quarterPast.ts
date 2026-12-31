import { fan, shards } from "../cuts"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, cells, glow, level, range, slab, upright } from "./tools"

const HUB = { x: 32, y: 18 }
const BRASS = ["#a5803c", "#b38c46", "#957234", "#c09a50"]
const IRON = ["#46506e", "#505a78", "#3c4662"]
const byHub = glow(HUB.x, HUB.y, 13, 0.26, 0.6)

const around = (turn: number, far: number) => [
  HUB.x + Math.sin(turn) * far,
  HUB.y - Math.cos(turn) * far,
]

/** A cogwheel, with as many teeth as go around it. */
const cog = (
  cut: Cutter,
  [x, y, size]: readonly [number, number, number],
  colors: readonly string[],
) => {
  const teeth = Math.round(size * 7)
  const rim = range(0, teeth * 4 - 1).flatMap((i) => {
    const turn = (i / (teeth * 4)) * Math.PI * 2
    const far = i % 4 < 2 ? size : size * 0.86
    return [at(x + Math.cos(turn) * far), at(y + Math.sin(turn) * far)]
  })
  cut(rim, {
    colors,
    light: 0.42,
    unlit: 0.62,
    cut: fan(at(x), at(y), 9, [at(size * 0.3), at(size * 0.62)]),
    lead: 5,
    inner: 2.6,
  })
  cut(ellipse(at(x), at(y), at(size * 0.2)), {
    colors: ["#2a2c44"],
    light: 0.36,
    lead: 4,
  })
}

/** The hours. Whoever painted them ran out of patience after four. */
const hour = (cut: Cutter, i: number) => {
  const [x, y] = around((i / 12) * Math.PI * 2, 9.9)
  const paint = {
    colors: ["#ffe2a0", "#ffd88a"],
    light: 0.9,
    unlit: 0.46,
    shines: true,
    lead: 4.4,
  }
  const strokes = i === 0 ? 4 : i <= 4 ? i : 1
  if (i > 4) {
    cut(cells(x, y - 0.72, x + 0.5, y, x, y + 0.72, x - 0.5, y), paint)
    return
  }
  range(0, strokes - 1).forEach((n) => {
    const aside = (n - (strokes - 1) / 2) * 0.46
    beam(cut, [x + aside, y - 0.72, x + aside, y + 0.72], 8, paint)
  })
}

/** Quarter Past Never: the inside of a clock that is as large as a tower. */
export const quarterPast: Character = {
  hues: {
    wall: ["#33405a", "#3a4864", "#2e3a52", "#44506c"],
    column: ["#566480", "#606e8a"],
    niche: ["#3e4c68", "#485672"],
    deep: ["#1e2638", "#242c40"],
  },
  stone: ["#3a3546", "#423c4e", "#322e3e", "#4c4454"],
  window: null,
  shine: { x: at(HUB.x), y: at(HUB.y) },
  sun: { x: at(HUB.x), y: -420 },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  back(cut) {
    slab(cut, [0, 0, 64, 36], {
      colors: ["#2f3a56", "#364260", "#2a344e"],
      light: byHub,
      unlit: 0.62,
      cut: shards(130, 5),
      inner: 2.4,
    })
    // The works, in the two passages that lead in
    cog(cut, [6, 21.6, 2.4], IRON)
    cog(cut, [10.4, 22.4, 2.2], BRASS)
    cog(cut, [14.4, 21.8, 1.9], IRON)
    cog(cut, [49.6, 10.4, 2], BRASS)
    cog(cut, [53.6, 11, 2.2], IRON)
    cog(cut, [58, 10.4, 2.3], BRASS)

    cut(ellipse(at(HUB.x), at(HUB.y), at(14.4), at(14.4), 60), {
      colors: BRASS,
      light: 0.46,
      unlit: 0.62,
      cut: fan(at(HUB.x), at(HUB.y), 60),
      lead: 7,
    })
    cut(ellipse(at(HUB.x), at(HUB.y), at(12), at(12), 60), {
      colors: ["#41608e", "#4a6b98", "#395680", "#5678a2"],
      light: glow(HUB.x, HUB.y, 11, 0.34, 0.62),
      unlit: 0.52,
      cut: fan(at(HUB.x), at(HUB.y), 12, [at(4), at(8)]),
      lead: 6,
    })
    // The glass that is lit from behind is no more than a ring, as one fights here.
    cut(ellipse(at(HUB.x), at(HUB.y), at(5.6), at(5.6), 40), {
      colors: ["#e8b458", "#f0c26c", "#d8a248", "#f6d084"],
      light: 0.74,
      unlit: 0.42,
      shines: true,
      cut: fan(at(HUB.x), at(HUB.y), 16, [at(4.2)]),
      lead: 6,
    })
    range(0, 11).forEach((i) => hour(cut, i))
    // Pegs in the rim, for whoever winds it. Each goes right through the brass.
    for (const [left, right, row] of [
      [20, 25, 28],
      [20, 24, 25],
      [18, 22, 22],
      [18, 22, 19],
      [18, 22, 16],
      [18, 23, 13],
      [20, 25, 10],
      [23, 28, 7],
    ]) {
      for (const side of [-1, 1]) {
        const from = side < 0 ? left : 64 - right
        slab(cut, [from, row, from + right - left, row + 0.72], {
          colors: IRON,
          light: 0.54,
          cut: upright(74),
        })
        const wall = side < 0 ? left : 64 - left
        const way = -side
        cut(
          cells(
            wall - way * 0.3,
            row + 0.7,
            wall + way * (right - left) * 0.66,
            row + 0.7,
            wall - way * 0.3,
            row + 2,
          ),
          { colors: IRON, light: 0.46, unlit: 0.7, lead: 5 },
        )
      }
    }
    slab(cut, [29, 5, 35, 5.72], {
      colors: IRON,
      light: 0.54,
      cut: upright(74),
    })
    for (const x of [29.5, 34.5]) {
      beam(cut, [x, 1.8, x, 5.2], 8, { colors: IRON, cut: level(60) })
    }
    // Arms of the hub, in place of the little hand that somebody has taken
    for (const side of [-1, 1]) {
      const arm = (from: number, to: number, row: number) => {
        const [a, b] = [HUB.x + side * from, HUB.x + side * to]
        slab(cut, [Math.min(a, b), row, Math.max(a, b), row + 0.6], {
          colors: BRASS,
          light: 0.56,
          cut: upright(60),
        })
        beam(
          cut,
          [b - side * 0.6, row + 0.5, HUB.x + side * 1.4, HUB.y + 1],
          [6, 11],
          {
            colors: BRASS,
            light: 0.5,
          },
        )
      }
      arm(6, 9, 21)
      arm(3, 6, 18)
    }
  },
  front(cut) {
    cut(ellipse(at(HUB.x), at(HUB.y + 0.4), at(1.9)), {
      colors: BRASS,
      light: 0.52,
      unlit: 0.7,
      cut: fan(at(HUB.x), at(HUB.y + 0.4), 8, [at(0.8)]),
      lead: 6,
    })
  },
}
