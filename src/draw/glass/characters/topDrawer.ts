import { fan } from "../cuts"
import { ellipse, lancet } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, level, range, slab, upright } from "./tools"

const TIMBER = ["#6a5248", "#785c4e", "#5e4842"]

/** What is seen through one window after the other, as one gets higher. */
const SKIES = [
  ["#2c5a8c", "#34689a", "#2a5080"],
  ["#3c4e9a", "#4658a6", "#36468e"],
  ["#4a3c94", "#5646a2", "#403488"],
] as const

/** A narrow window at his side, with what is out there at this height. */
const window = (cut: Cutter, x: number, sill: number, sky: 0 | 1 | 2) => {
  const outline = lancet(at(x), at(sill), at(2.2), at(8))
  cut(outline, {
    colors: SKIES[sky],
    light: 0.5,
    unlit: 0.85,
    shines: true,
    cut: fan(at(x), at(sill - 3), 9, [90, 200]),
    lead: 7,
  })
  const [left, right] = [x - 1, x + 1]
  if (sky === 0) {
    // The yard, with its trees
    for (const [aside, high] of [
      [-0.55, 2.6],
      [0.5, 3.3],
    ]) {
      cut(ellipse(at(x + aside), at(sill - high), 38, 52), {
        colors: ["#2f7a62", "#388a6c"],
        light: 0.5,
        unlit: 0.8,
        cut: level(40),
        lead: 5,
      })
      beam(cut, [x + aside, sill, x + aside, sill - high + 0.6], 6, {
        colors: TIMBER,
      })
    }
  } else if (sky === 1) {
    // The roofs, and a weathercock that looks up at him
    slab(cut, [left, sill - 1.7, right, sill], {
      colors: ["#8a5c86", "#7c5078"],
      cut: level(28),
    })
    cut([x - 1, sill - 1.7, x, sill - 3.4, x + 1, sill - 1.7].map(at), {
      colors: ["#a0688c", "#8e5a80"],
      light: 0.5,
      cut: level(26),
      lead: 5,
    })
    beam(cut, [x, sill - 3.4, x, sill - 4.6], 3, { colors: ["#d8a848"] })
    beam(cut, [x - 0.5, sill - 4.6, x + 0.5, sill - 4.4], 9, {
      colors: ["#e8b850"],
      light: 0.6,
    })
  } else {
    // Nothing but the moon, and clouds below it
    cut(ellipse(at(x), at(sill - 4.6), 46), {
      colors: ["#f4e8b8", "#ffe9a0"],
      light: 0.8,
      unlit: 1,
      shines: true,
      cut: fan(at(x), at(sill - 4.6), 5),
      lead: 5,
    })
    for (const [aside, up] of [
      [-0.5, 0.5],
      [0.5, 0.9],
      [0, 0.2],
    ]) {
      cut(ellipse(at(x + aside), at(sill - up), 52, 30), {
        colors: ["#8c86c4", "#a09ad0"],
        light: 0.5,
        unlit: 0.8,
        lead: 5,
      })
    }
  }
}

/**
 * The hall of the Tallboyar, who stands in the middle of it. Beside him are the windows:
 * the yard in the lowest, the roofs in the next, and only the moon at the top.
 */
export const topDrawer: Character = {
  hues: {
    wall: ["#2c3058", "#333862", "#282a50", "#3a3e68"],
    column: ["#565c88", "#606694"],
    niche: ["#444a74", "#4c527e"],
    deep: ["#1c1e3a", "#222444"],
  },
  window: null,
  isEven: true,
  hasNave: false,
  hasRoses: false,
  hasLamps: false,
  back(cut) {
    slab(cut, [1, 1, 31, 52], {
      colors: ["#30345c", "#383c66", "#2a2e54"],
      light: 0.36,
      unlit: 0.68,
      cut: upright(120),
      inner: 2,
    })
    for (const side of [-1, 1] as const) {
      const to = (far: number) => (side < 0 ? far : 32 - far)
      window(cut, to(2.9), 50.5, 0)
      window(cut, to(3.1), 36.5, 1)
      window(cut, to(3.1), 22.6, 1)
      window(cut, to(3), 16.6, 2)
      // The roof comes down to the wall at both sides of his hat.
      for (const far of range(0, 2)) {
        beam(
          cut,
          [to(1), 9.2 - far * 2.9, to(9.4 - far * 2.9), 1],
          far === 0 ? 20 : 11,
          { colors: TIMBER, light: 0.42, cut: upright(190) },
        )
      }
    }
  },
}
