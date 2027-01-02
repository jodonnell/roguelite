import { bricks, fan, shards, strips } from "../cuts"
import { arch, box, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, board, books, cells } from "./joinery"

const BEAM = { colors: ["#6a4a48", "#745048", "#5e4246", "#7e5a4c"] }
const DARK = { colors: ["#3c2c3e", "#443244"], light: 0.34 }
const STRAW = ["#8a6c3c", "#967844", "#7c6038"]
const MOON = { x: at(32), y: at(4.6) }

/** As the picture of the room has it: the roof comes down one cell in three. */
const roofAt = (x: number) =>
  1 + Math.max(0, 9 - Math.floor(Math.min(x, 64 - x) / 3))

/** The front of the loft, with a round window that a giant's face would fill. */
const gable = (cut: Cutter) => {
  cut(box(0, 0, at(64), at(16)), {
    colors: ["#b87c2c", "#c48838", "#a86e24", "#d09444"],
    light: (x, y) =>
      0.46 +
      0.12 *
        Math.exp(-((x - MOON.x) ** 2 / 500000 + (y - MOON.y) ** 2 / 90000)),
    unlit: 0.94,
    cut: strips(Math.PI / 2 + 0.0001, 74),
    inner: 2.6,
  })
  cut(ellipse(MOON.x, MOON.y, at(3.5), at(3.05), 40), {
    ...BEAM,
    light: 0.46,
    cut: fan(MOON.x, MOON.y, 18),
    lead: 7,
  })
  cut(ellipse(MOON.x, MOON.y, at(3.05), at(2.65), 40), {
    colors: ["#3a5aa8", "#3450a0", "#4468b4"],
    light: 0.72,
    unlit: 0.4,
    shines: true,
    cut: shards(84, 9),
    lead: 6,
  })
  cut(ellipse(MOON.x + 34, MOON.y - 20, 88, 88, 30), {
    colors: ["#f0dca0", "#e8d090", "#f4e4b4"],
    light: 0.92,
    unlit: 0.36,
    shines: true,
    cut: fan(MOON.x + 60, MOON.y, 7, [40]),
    lead: 5,
  })
}

/** The middle of the hole that the cat looks in by. */
const HOLE = { x: 29, y: 16 }

/** So the giant does have a cat, and only its eyes fit. */
const cat = (cut: Cutter) => {
  const { x, y } = HOLE
  cut(arch(at(x), at(y), at(16), at(6.9)), {
    ...BEAM,
    light: 0.42,
    cut: fan(at(x), at(y + 1), 26),
    lead: 7,
  })
  cut(arch(at(x), at(y), at(14.8), at(6.3)), {
    colors: ["#1c1838", "#221c40", "#181430"],
    light: 0.3,
    cut: shards(130, 8),
    lead: 6,
  })
  for (const way of [-1, 1]) {
    const [u, v] = [x + way * 3, y - 3.3]
    // Each slants down to the nose, as eyes do that have seen a mouse.
    const lid = cells([
      u - way * 1.9,
      v + 0.75,
      u - way * 0.9,
      v - 0.85,
      u + way * 0.7,
      v - 1.45,
      u + way * 1.95,
      v - 0.95,
      u + way * 1.6,
      v + 0.5,
      u + way * 0.2,
      v + 1.3,
    ])
    cut(lid, {
      colors: ["#b8e040", "#c8e858", "#a4d038", "#e0e860"],
      light: 0.94,
      unlit: 0.16,
      shines: true,
      isSoft: true,
      cut: fan(at(u), at(v), 11, [at(0.9)]),
      lead: 6,
    })
    cut(ellipse(at(u), at(v - 0.05), at(0.34), at(1.2), 18), {
      colors: ["#14102c"],
      light: 0.2,
      lead: 4,
    })
  }
  cut(cells([x - 0.5, 14.6, x + 0.5, 14.6, x, 15]), {
    colors: ["#e07c94"],
    light: 0.56,
    isSoft: true,
    lead: 4,
  })
}

const rafters = (cut: Cutter) => {
  for (const way of [-1, 1]) {
    const foot = 32 - way * 30
    beam(cut, [foot, 11.6, 32 - way * 3, 2.1], 0.75, { ...BEAM, light: 0.4 })
    beam(cut, [32 - way * 15, 15.9, 32 - way * 15, 8.3], 0.75, BEAM)
    beam(cut, [32 - way * 15, 11, 32 - way * 11.6, 8.4], 0.5, BEAM)
    beam(cut, [32 - way * 9.5, 8, 32 - way * 4, 2.4], 0.44, DARK)
  }
  // The tie beam, from one side of the roof to the other
  board(cut, [15, 8, 34, 0.75], { ...BEAM, light: 0.54, unlit: 0.98 })
  for (let x = 17; x < 49; x += 5) {
    cut(ellipse(at(x), at(8.38), 9, 9, 10), {
      colors: ["#8a7a5c"],
      light: 0.5,
      lead: 3,
    })
  }
  // A swing, and a coffin of a violin, to get up to the hatch by
  const rope = { colors: ["#a08a5c"], light: 0.5 }
  for (const x of [27.4, 30.6]) {
    beam(cut, [x, 1.9, x, 6.5], 0.14, rope)
    cut(ellipse(at(x), at(6.6), 10, 12, 10), { ...rope, lead: 3 })
  }
  board(cut, [27, 6, 4, 0.34], { ...BEAM, light: 0.54, unlit: 0.98 })
  cut(
    cells([
      33, 4, 39, 4, 39, 4.6, 38.7, 5.15, 37.8, 5.45, 36.9, 5.35, 36.2, 4.95,
      35.6, 4.9, 35.1, 5.2, 34.3, 5.3, 33.4, 5.05, 33, 4.6,
    ]),
    {
      colors: ["#6c4450", "#784c54", "#603c4a"],
      light: 0.48,
      unlit: 0.7,
      cut: strips(Math.PI / 2, 96),
      lead: 6,
    },
  )
  for (const x of [34, 38]) {
    beam(cut, [x, 1.4, x, 4], 0.14, rope)
    board(cut, [x - 0.16, 4, 0.32, 1.3], { colors: ["#a8823c"], light: 0.5 })
  }
  board(cut, [33, 4, 6, 0.32], { ...BEAM, light: 0.54, unlit: 0.98 })
}

const trunks = (cut: Cutter) => {
  // Left: a trunk, and a hatbox on a wardrobe that lies on its back
  board(cut, [12, 10, 5, 6], { ...BEAM, light: 0.4 })
  board(cut, [12.4, 10.7, 4.2, 4.9], DARK)
  for (const x of [13.2, 15.8]) {
    cut(ellipse(at(x), at(13.2), 12, 12, 12), {
      colors: ["#a8823c"],
      light: 0.5,
      lead: 4,
    })
  }
  board(cut, [12, 10, 5, 0.42], { ...BEAM, light: 0.54, unlit: 0.98 })
  cut(cells([8, 13, 12, 13, 12, 16, 8, 16]), {
    colors: ["#4e5a80", "#58648a", "#465274"],
    light: 0.42,
    unlit: 0.7,
    cut: bricks(80, 62, 3),
    lead: 6,
  })
  for (const x of [8.7, 11]) {
    board(cut, [x, 13, 0.34, 3], { colors: ["#a8823c"], light: 0.46 })
  }
  board(cut, [8, 13, 4, 0.36], { ...BEAM, light: 0.54, unlit: 0.98 })
  // Straw, for guests
  cut(limb(cells([2, 16, 4, 15.4, 6.4, 15.6, 7.4, 16]), [10, 32, 26, 8]), {
    colors: STRAW,
    light: 0.44,
    unlit: 0.7,
    cut: strips(1.1, 22),
    lead: 4,
  })
  // The giant's boots stand where he took them off, before the wall.
  cut(
    cells([
      41.6, 8.8, 45, 8.8, 45, 13.6, 45.4, 16, 39, 16, 39.2, 14.8, 41.4, 13.7,
    ]),
    {
      colors: ["#5a4658", "#644e5e", "#523f52"],
      light: 0.42,
      unlit: 0.7,
      cut: shards(110, 5),
      lead: 6,
    },
  )
  board(cut, [38.9, 15.6, 6.6, 0.4], DARK)
}

/** Where the mouse lives. He has taken what he needed, one thing at a time. */
const parlor = (cut: Cutter) => {
  cut(cells([50.4, 9, 62.8, 9, 62.8, 12, 50.4, 12]), {
    colors: ["#6a3e50", "#744656", "#60384c"],
    light: 0.5,
    unlit: 0.9,
    cut: strips(0, 62),
    lead: 6,
  })
  // A stamp for a picture, a candle end, a bed in a matchbox
  cut(box(at(53.4), at(9.35), 66, 82), {
    colors: ["#c8b890"],
    light: 0.52,
    lead: 4,
  })
  cut(box(at(53.4) + 9, at(9.35) + 9, 48, 64), {
    colors: ["#5a7ab0", "#6a4a7c"],
    light: 0.5,
    cut: (_, y) => (y > at(10.1) ? 1 : 0),
    lead: 3,
  })
  cut(ellipse(at(53.95), at(9.95), 13, 15, 14), {
    colors: ["#d8c49c"],
    light: 0.56,
    lead: 3,
  })
  board(cut, [59.2, 11.1, 2.6, 0.9], { colors: ["#4a6a94"], light: 0.46 })
  cut(cells([59.3, 11.1, 59.4, 10.7, 61.4, 10.8, 61.7, 11.1]), {
    colors: ["#c89aa4", "#b88a9c"],
    light: 0.54,
    lead: 4,
  })
  books(cut, [56.6, 58.2, 9.9], 0.7, ["#8a5a4a", "#4a6a8a", "#6a8a5a"], 0.46)
  board(cut, [56.4, 9.9, 2, 0.16], BEAM)
  // The light of a thimble full of oil
  cut(ellipse(at(51.6), at(10.2), 46, 52, 20), {
    colors: ["#e8a848", "#f0bc60"],
    light: 0.8,
    unlit: 0.62,
    shines: true,
    cut: fan(at(51.6), at(10.2), 9, [22]),
    lead: 4,
  })
  // A cotton reel, to climb up by
  board(cut, [46.6, 14.4, 2.8, 1.2], { colors: ["#a84a5c"], light: 0.48 })
  board(cut, [46, 14, 4, 0.4], { ...BEAM, light: 0.54, unlit: 0.98 })
  board(cut, [46, 15.6, 4, 0.4], { ...BEAM, light: 0.5 })
  board(cut, [51, 10, 3, 0.24], { ...BEAM, light: 0.52 })
}

export const hungryLoft: Character = {
  hues: {
    wall: ["#a8742c", "#b48036"],
    column: ["#544a70"],
    niche: ["#9a6a2c"],
    deep: ["#1e1c3c", "#24203e"],
  },
  stone: ["#5e4048", "#684848", "#543a46", "#704e4c"],
  stoneCut: bricks(210, 60, 3),
  window: null,
  windowsAt: [],
  shine: MOON,
  sun: { x: MOON.x + 300, y: -380 },
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  hasRoses: false,
  back(cut) {
    gable(cut)
    cat(cut)
    rafters(cut)
    trunks(cut)
    parlor(cut)
    for (const way of [-1, 1]) {
      const x = (v: number) => 32 + way * v
      beam(cut, [x(33), 8.2, x(4.8), -0.7], 0.5, { ...BEAM, light: 0.46 })
    }
  },
  front(cut) {
    // Tiles, as they lie on the roof. Over them there is only night.
    for (const way of [-1, 1]) {
      const x = (v: number) => 32 + way * v
      cut(cells([x(33), -1, x(33), 7.9, x(4.2), -1]), {
        colors: ["#181838", "#1c1c40", "#161a34"],
        light: 0.24,
        unlit: 0.8,
        cut: shards(140, 2),
        lead: 7,
      })
      // A lath along each stretch of the roof
      for (let edge = 3; edge < 27; edge += 3) {
        const [here, y] = [32 - way * (32 - edge), roofAt(edge + 0.5)]
        const [bend, end] = [here + way * 2, here + way * 3]
        const under = [here, y + 1, bend, y, end, y]
        const over = [end, y - 0.3, bend, y - 0.3, here, y + 0.7]
        cut(cells([...under, ...over]), { ...BEAM, light: 0.5 })
      }
    }
    // The floor of the mouse is the giant's skirting board.
    board(cut, [50, 12, 13, 0.4], { ...BEAM, light: 0.56, unlit: 0.98 })
    board(cut, [50, 12.4, 13, 0.6], { ...BEAM, light: 0.42 })
    // The board of the trap: one step up, and rather too clean
    board(cut, [24, 15, 16, 0.3], {
      colors: ["#a87c4c"],
      light: 0.56,
      unlit: 0.98,
    })
    board(cut, [24, 15.3, 16, 0.7], {
      colors: ["#8a6040", "#966844"],
      light: 0.46,
    })
  },
}
