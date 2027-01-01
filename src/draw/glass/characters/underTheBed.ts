import { fan } from "../cuts"
import { scatter } from "../noise"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, cells, glow, level, range, slab, upright } from "./tools"

/** The night that is left over when a room has gone to sleep. */
const NIGHT = ["#2e2f6c", "#34377a", "#292a60", "#3a3a80"]
const TIMBER = ["#6e4a68", "#7c5674", "#60405e"]
const BLANKET = ["#5a4490", "#4c4c98", "#66488c", "#44508e"]
const MOON = { x: 16, y: 11.4 }
const SCALLOPS = 8

/** Where the blanket ends, which hangs down on the far side. */
const hemAt = (x: number) => {
  const part = (x / 32) * SCALLOPS
  return 7.7 + Math.abs(Math.sin(part * Math.PI)) * 0.9
}

/** Squares of cloth, each sewn on by hand. */
const patches = (x: number, y: number) => {
  const row = Math.floor((y + Math.sin(x / 150) * 14) / 92)
  const column = Math.floor((x + Math.sin(y / 100) * 12 + (row % 2) * 48) / 96)
  return Math.floor(scatter(column, row) * 4) + 4 * (column + 100 + row * 60)
}

/** A leg of the bed, as thick as a tower, turned by a carver who liked spheres. */
const leg = (cut: Cutter, x: number) => {
  const wood = {
    colors: TIMBER,
    light: 0.42,
    unlit: 0.8,
    cut: upright(44),
    lead: 6,
    inner: 2,
  }
  slab(cut, [x - 1.1, 2, x + 1.1, 5.4], wood)
  cut(
    cells(
      x - 0.8, 7.9, x - 1.15, 11, x - 0.62, 14.6,
      x + 0.62, 14.6, x + 1.15, 11, x + 0.8, 7.9,
    ), // prettier-ignore
    wood,
  )
  cut(ellipse(at(x), at(6.6), at(1.5), at(1.35), 30), {
    ...wood,
    light: 0.48,
    cut: fan(at(x), at(6.6), 10, [at(0.7)]),
  })
  for (const [y, wide] of [
    [5.2, 1.3],
    [7.8, 1.2],
    [14.4, 0.95],
  ]) {
    slab(cut, [x - wide, y, x + wide, y + 0.32], {
      colors: ["#a8844e", "#b8945a"],
      light: 0.5,
      lead: 5,
    })
  }
  cut(ellipse(at(x), at(15.4), at(0.95), at(0.75), 26), {
    ...wood,
    light: 0.46,
    cut: fan(at(x), at(15.4), 7),
  })
}

/** A shoebox. What is in it is written on it, and has been crossed out. */
const shoebox = (cut: Cutter) => {
  slab(cut, [6.25, 13.9, 9.75, 16], {
    colors: ["#3f8a8c", "#4a9a98", "#387a80"],
    light: 0.48,
    unlit: 0.85,
    cut: upright(70),
    lead: 6,
    inner: 2.2,
  })
  slab(cut, [7.1, 14.5, 8.9, 15.5], {
    colors: ["#e0cfa8"],
    light: 0.6,
    lead: 4.5,
  })
  for (const [y, to] of [
    [14.8, 8.6],
    [15.15, 8.2],
  ]) {
    beam(cut, [7.4, y, to, y - 0.03], 2.4, {
      colors: ["#4a3468"],
      light: 0.4,
      lead: 1,
    })
  }
}

const lid = (cut: Cutter) =>
  slab(cut, [6, 13.27, 10, 14], {
    colors: ["#58a8a4", "#4a9a98"],
    light: 0.55,
    unlit: 0.85,
    cut: upright(106),
    lead: 6,
    inner: 2.2,
  })

/** Picture books. In each of them a page has been skipped. */
const BOOKS = [
  [22, 26, 13.27, 13.98, "#a8688c", "#c88cac"],
  [22.35, 25.75, 14.05, 15.05, "#5870b0", "#7890d0"],
  [22.05, 26.1, 15.1, 16, "#a87c4c", "#c89c68"],
] as const
const books = (cut: Cutter, which: readonly (typeof BOOKS)[number][]) => {
  for (const [from, to, top, bottom, color, edge] of which) {
    slab(cut, [from, top, to, bottom], {
      colors: [color, edge],
      light: 0.5,
      unlit: 0.85,
      cut: (x) => (x < at(from + 0.7) ? 1 : 0),
      lead: 5.5,
      inner: 2,
    })
    slab(cut, [from + 0.95, top + 0.2, to + 0.02, bottom - 0.2], {
      colors: ["#e4d8bc", "#d4c8b0"],
      light: 0.58,
      unlit: 0.85,
      cut: level(10),
      lead: 3.4,
      inner: 1.2,
    })
  }
}

/** Under a bed that is as large as a castle. It is the castle's. */
export const underTheBed: Character = {
  hues: {
    wall: NIGHT,
    column: TIMBER,
    niche: NIGHT,
    deep: ["#1a1a44"],
  },
  stone: ["#523e6a", "#5c4674", "#48365e"],
  stoneCut: level(60),
  window: null,
  shine: { x: at(MOON.x), y: at(MOON.y) },
  sun: { x: at(MOON.x), y: -340 },
  windowsAt: [],
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  hasLamps: false,
  boards: null,
  holds(cut) {
    lid(cut)
    books(cut, BOOKS.slice(0, 1))
  },
  back(cut) {
    // The room on the other side, where the moon lies on the floor
    slab(cut, [0, 0, 32, 18], {
      colors: NIGHT,
      light: glow(MOON.x, MOON.y, 13, 0.3, 0.66),
      unlit: 0.85,
      cut: (x, y) => Math.floor(x / 150) * 40 + Math.floor(y / 120),
      lead: 5,
      inner: 2.4,
    })
    for (const [i, x] of range(9.4, 20.6, 2.8).entries()) {
      cut(cells(x, 11.6, x + 2.4, 11.6, x + 1.5, 15.9, x - 1.5, 15.9), {
        colors: ["#8c98dc", "#a0a8e4", "#7c8cd4"],
        light: 0.6 + (i % 2) * 0.03,
        // Dim while there are foes, as it isn't a block that one can stand on
        unlit: 0.42,
        shines: true,
        cut: level(74),
        lead: 4,
        inner: 1.8,
      })
    }
    // What has rolled under here, and been missed
    cut(ellipse(at(12.6), at(14.9), 62, 62, 34), {
      colors: ["#a87c4c", "#4c8890", "#8c5c90"],
      light: 0.5,
      unlit: 0.85,
      cut: fan(at(12.6), at(14.9), 6, [20]),
      lead: 5,
      inner: 2.2,
    })
    cut(ellipse(at(19.6), at(15.2), 46, 46, 28), {
      colors: ["#8c80b8", "#9a8ec4"],
      light: 0.5,
      cut: fan(at(19.6), at(15.2), 7, [30]),
      lead: 5,
      inner: 2,
    })
    for (const side of [-1, 1]) {
      cut(ellipse(at(19.6) + side * 13, at(15.2), 6, 6, 12), {
        colors: ["#2a1c4c"],
        light: 0.35,
        lead: 3,
      })
    }
    // The blanket has slipped, as every night.
    const hem = range(0, 32, 0.4).flatMap((x) => [x, hemAt(x)])
    cut(cells(0, 1.6, ...hem, 32, hemAt(32), 32, 1.6), {
      colors: BLANKET,
      light: glow(MOON.x, 9, 12, 0.34, 0.5),
      unlit: 0.85,
      cut: patches,
      lead: 6,
      inner: 2.2,
    })
    for (const i of range(0, SCALLOPS)) {
      const x = (i / SCALLOPS) * 32
      beam(cut, [x, 7.7, x, 8.9], [3, 7], {
        colors: ["#c8a868"],
        light: 0.55,
        lead: 4,
      })
    }
    // The slats, and the mattress that sinks through between them
    slab(cut, [0, 0, 32, 1.9], {
      colors: ["#7c6a9c", "#8474a4", "#70608f"],
      light: 0.42,
      unlit: 0.8,
      cut: upright(52),
      lead: 5,
      inner: 1.8,
    })
    for (const x of range(0.5, 31, 3.1)) {
      slab(cut, [x, 0, x + 1.5, 2], {
        colors: TIMBER,
        light: 0.44,
        unlit: 0.8,
        cut: level(48),
        lead: 6,
        inner: 2,
      })
    }
    slab(cut, [0, 1.9, 32, 2.5], {
      colors: TIMBER,
      light: 0.5,
      unlit: 0.8,
      cut: upright(230),
      lead: 6,
      inner: 2.2,
    })
    leg(cut, 2.6)
    leg(cut, 29.4)
    shoebox(cut)
    books(cut, BOOKS.slice(1))
  },
}
