import { bricks, fan, strips } from "../cuts"
import { arch, box, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { chimney, roof } from "./openSky"
import { at, beam } from "./tools"

const COPPER = ["#4c988e", "#5aa89c", "#3f867e"]
const STONE = ["#3c5470", "#46607e", "#344a64"]
const LINEN = ["#c8b8e0", "#d8cce8"]
const WIDE = 96

/** Somebody left by this window, on knotted sheets. It still has its light on. */
const leftBy = (cut: Cutter, x: number, lit: readonly string[]) => {
  const foot = 12
  cut(box(at(x - 2.6), at(1), at(5.2), at(foot - 1)), {
    colors: STONE,
    light: 0.34,
    cut: bricks(62, 34, 2),
    inner: 2.2,
  })
  cut(arch(at(x), at(6.6), at(2.7), at(3.9)), {
    colors: COPPER,
    light: 0.5,
  })
  cut(arch(at(x), at(6.4), at(2.1), at(3.4)), {
    colors: lit,
    light: 1,
    unlit: 0.62,
    cut: strips(0, 41),
    shines: true,
  })
  // One wing of it stands open, as nobody shut it.
  for (const side of [-1, 1]) {
    const inner = x + side * 1.15
    const outer = x + side * (side > 0 ? 2.25 : 1.9)
    cut(
      [
        at(inner), at(4.2), at(outer), at(3.9), at(outer), at(6.9), at(inner),
        at(6.5),
      ], // prettier-ignore
      { colors: COPPER, light: 0.46, cut: strips(0, 60) },
    )
  }
  cut(box(at(x - 1.6), at(6.5), at(3.2), at(0.35)), {
    colors: COPPER,
    light: 0.55,
  })
  const sway = [0, 0.25, -0.15, 0.2, 0]
  for (let i = 0; i < 4; i += 1) {
    const y = 6.7 + i * 1.15
    cut(
      limb(
        [
          at(x + 0.4 + sway[i]), at(y), at(x + 0.4 + (sway[i] + sway[i + 1]) / 2),
          at(y + 0.55), at(x + 0.4 + sway[i + 1]), at(y + 1.1),
        ], // prettier-ignore
        [7, 15, 7],
      ),
      { colors: LINEN, light: 0.56, lead: 4, isSoft: true },
    )
  }
}

/** How far down its square part begins, and where its clock is. */
const TOWER = { half: 4.6, eaves: 3.6, foot: 15, clock: 7, size: 2.9 }

/** The church of the wedding, over all roofs, with a clock that is a hundred years late. */
const clockTower = (cut: Cutter, x: number) => {
  const { half, eaves, foot, clock, size } = TOWER
  cut(box(at(x - half), at(eaves), at(half * 2), at(foot - eaves)), {
    colors: STONE,
    light: 0.34,
    cut: bricks(150, 84, 4),
    inner: 2.2,
  })
  for (const side of [-1, 1]) {
    cut(
      limb(
        [at(x + side * half), at(eaves), at(x + side * half), at(foot)],
        [20],
      ),
      { colors: COPPER, light: 0.36, cut: bricks(200, 150, 2) },
    )
    // A small spire at each corner
    cut(
      [
        at(x + side * half - 0.7), at(eaves), at(x + side * half), at(1.1),
        at(x + side * half + 0.7), at(eaves),
      ], // prettier-ignore
      { colors: COPPER, light: 0.42 },
    )
  }
  cut(
    [
      at(x - half),
      at(eaves + 0.3),
      at(x),
      at(-1.4),
      at(x + half),
      at(eaves + 0.3),
    ],
    {
      colors: COPPER,
      light: 0.44,
      cut: strips(0, 92),
    },
  )
  const middle = at(clock)
  cut(ellipse(at(x), middle, at(size) + 26, at(size) + 26, 48), {
    colors: COPPER,
    light: 0.5,
    cut: fan(at(x), middle, 24),
  })
  cut(ellipse(at(x), middle, at(size), at(size), 48), {
    colors: ["#ffdf94", "#ffeab4"],
    light: 0.95,
    unlit: 0.6,
    cut: fan(at(x), middle, 12, [at(size * 0.3), at(size * 0.72)]),
    shines: true,
    lead: 6,
  })
  // It stopped while they waited for him
  for (const [dx, dy, thick] of [
    [-0.34, -2.3, 13],
    [-1.1, -0.95, 17],
  ]) {
    cut(
      limb([at(x), middle, at(x + dx), at(clock + dy)], [thick, thick * 0.5]),
      { colors: ["#2a2050"], light: 0.4, lead: 3 },
    )
  }
  cut(ellipse(at(x), middle, 20), { colors: ["#2a2050"], light: 0.4 })
}

/** Houses side by side, at night. Out of two of their windows hang knotted sheets. */
export const longRoofs: Character = {
  isOpenAir: true,
  shine: { x: at(48), y: at(TOWER.clock) },
  back(cut) {
    for (const side of [0, 1]) {
      const from = (x: number) => (side ? WIDE - x : x)
      const span = (a: number, b: number): [number, number] =>
        side ? [WIDE - b, WIDE - a] : [a, b]
      roof(cut, [...span(0.5, 13), 9.6, 14], 0.3)
      roof(cut, [...span(25, 42), 10.6, 15], 0.3)
      for (const [x, top] of [
        [4.2, 7.6],
        [39, 8.4],
      ]) {
        chimney(cut, from(x), top, 12)
      }
    }
    leftBy(cut, 23.4, ["#ffcf7a", "#ffe0a0", "#ffbe62"])
    leftBy(cut, WIDE - 23.4, ["#ffb0c8", "#ffd0dc", "#f898b8"])
    clockTower(cut, 48)
    roof(cut, [40, 56, 11.4, 15], 0.28)
    // A wire goes from house to house, for nobody knows whom.
    beam(cut, [25.9, 3.4, 43.4, 4.6], 4, { colors: COPPER, light: 0.4 })
    beam(cut, [52.6, 4.6, 70.1, 3.4], 4, { colors: COPPER, light: 0.4 })
  },
}
