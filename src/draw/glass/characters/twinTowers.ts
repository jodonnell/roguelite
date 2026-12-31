import { bricks, fan, shards, strips } from "../cuts"
import { scatter } from "../noise"
import { arch, box, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, board, cells, waking } from "./joinery"

const WOOD = { colors: ["#6a5058", "#745a62", "#5e464e"] }
const PALE = ["#5a6088", "#646a92", "#50567e"]
const MOON = { x: at(52), y: at(8) }
const FLOOR = 34

const sky = (cut: Cutter) => {
  cut(box(0, 0, at(96), at(36)), {
    colors: ["#24407c", "#2a4886", "#1f3870", "#305090"],
    light: (x, y) =>
      0.4 +
      0.34 * Math.exp(-((Math.hypot(x - MOON.x, y - MOON.y) / at(13)) ** 2)) +
      Math.max(0, y / at(FLOOR) - 0.4) * 0.14,
    unlit: 0.56,
    isSoft: true,
    // Rings of night round the moon
    cut: (x, y) => {
      const far = Math.hypot(x - MOON.x, (y - MOON.y) * 1.25)
      const ring = Math.floor(far / 190)
      const way = Math.atan2(y - MOON.y, x - MOON.x) + ring * 0.4
      return ring * 40 + Math.floor((way + 9) / (0.9 / (1 + ring * 0.42)))
    },
    lead: 5,
    inner: 3,
  })
  cut(ellipse(MOON.x, MOON.y, at(3), at(3), 40), {
    colors: ["#e8e0b8", "#f2eac4", "#dcd4a8"],
    light: 0.88,
    unlit: 0.44,
    shines: true,
    cut: shards(84, 4),
    lead: 6,
    inner: 3,
  })
  // Somebody missed, once: a pudding stuck on it
  cut(ellipse(MOON.x + 64, MOON.y - 42, 34, 28, 16), {
    colors: ["#a07860", "#94705a"],
    light: 0.6,
    unlit: 0.44,
    cut: shards(26, 2),
    lead: 5,
  })
  cut(
    limb(
      [
        MOON.x + 58,
        MOON.y - 22,
        MOON.x + 54,
        MOON.y + 16,
        MOON.x + 60,
        MOON.y + 46,
      ],
      [12, 8, 5],
    ),
    {
      colors: ["#a07860"],
      light: 0.58,
      unlit: 0.44,
      lead: 4,
    },
  )
  for (let i = 0; i < 30; i += 1) {
    const x = 3 + scatter(i, 3) * 90
    const y = 1.6 + scatter(i, 4) * 15
    if (Math.hypot(x - 52, y - 8) < 6) continue
    const big = 7 + scatter(i, 5) * 9
    cut(
      [
        at(x),
        at(y) - big,
        at(x) + big * 0.6,
        at(y),
        at(x),
        at(y) + big,
        at(x) - big * 0.6,
        at(y),
      ],
      {
        colors: ["#f0e4b0"],
        light: 0.86,
        unlit: 0.5,
        shines: true,
        lead: 2.6,
      },
    )
  }
}

/** It brought up the suppers, until somebody thought of the cannon. */
const hoist = (cut: Cutter) => {
  const wood = { colors: ["#6a5058", "#745a62"], light: 0.5, lead: 6 }
  const rope = { colors: ["#a08c70"], light: 0.48, lead: 4 }
  cut(box(at(36.92), at(12.6), at(0.16), at(6.6)), rope)
  for (const x of [34.3, 39.7]) {
    cut(cells([36.92, 19.1, 37.08, 19.1, x + 0.08, 22.1, x - 0.08, 22.1]), rope)
  }
  cut(ellipse(at(37), at(13.1), at(0.55), at(0.55), 16), {
    ...wood,
    cut: fan(at(37), at(13.1), 8),
  })
  cut(ellipse(at(37), at(19), at(0.26), at(0.26), 12), {
    colors: ["#8a86a8"],
    light: 0.52,
    lead: 5,
  })
  cut(box(at(34), at(22), at(6), at(0.5)), {
    ...wood,
    cut: strips(0, 62),
  })
  cut(cells([34.6, 22.5, 39.4, 22.5, 38.8, 22.9, 35.2, 22.9]), wood)
}

/** The bell for supper hangs on it. When it rang, one ducked. */
const post = (cut: Cutter) => {
  const wood = { colors: ["#6a5058", "#745a62"], light: 0.48, lead: 6 }
  cut(box(at(42.9), at(28.7), at(0.44), at(FLOOR - 28.7)), wood)
  cut(cells([42.9, 30.3, 41.9, 29.1, 42.2, 28.9, 43.1, 29.9]), wood)
  cut(box(at(41), at(28.6), at(2.7), at(0.42)), wood)
}

/** The hills, and the town that lay between the two and ducked. */
const town = (cut: Cutter) => {
  cut(
    cells([
      20, 36, 20, 27, 27, 25, 34, 26.4, 41, 24.4, 49, 26, 57, 24, 66, 26, 76,
      24, 76, 36,
    ]),
    {
      colors: ["#24305e", "#283466", "#202b56"],
      light: 0.36,
      unlit: 0.58,
      cut: shards(150, 8),
      lead: 6,
      inner: 2.6,
    },
  )
  const houses = [
    [26, 3.4, 3.2],
    [30.2, 2.8, 4.4],
    [34, 3.6, 3],
    [38.6, 2.8, 5],
    [42.4, 3.4, 3.4],
    [51, 3, 4.2],
    [55, 2.6, 3],
  ] as const
  for (const [i, [x, w, h]] of houses.entries()) {
    const y = FLOOR - h
    cut(box(at(x), at(y), at(w), at(h)), {
      colors: ["#343a68", "#3a4070", "#2e345e"],
      light: 0.4,
      unlit: 0.62,
      cut: bricks(84, 44, i),
      lead: 6,
      inner: 2.4,
    })
    // Each roof has been mended with a pot, a pan or a bath.
    cut(cells([x - 0.4, y + 0.1, x + w * 0.5, y - 1.9, x + w + 0.4, y + 0.1]), {
      colors: ["#4e4674", "#58507e", "#443c68"],
      light: 0.42,
      unlit: 0.62,
      cut: strips(0, 26),
      lead: 6.5,
      inner: 2.4,
    })
    if (i % 2) {
      cut(ellipse(at(x + w * 0.68), at(y - 0.72), at(0.5), at(0.34), 14), {
        colors: ["#8a86a8"],
        light: 0.46,
        cut: fan(at(x + w * 0.68), at(y), 7),
        lead: 4.5,
      })
    }
    cut(arch(at(x + w / 2), at(y + 1.9), at(0.9), at(1.2)), {
      colors: ["#c89a4c", "#d4a858"],
      light: 0.62,
      unlit: 0.44,
      shines: true,
      cut: (u) => (u < at(x + w / 2) ? 0 : 1),
      lead: 5,
    })
  }
}

/** What is inside of the left tower: its round wall, and what one walks on. */
const tower = (cut: Cutter) => {
  cut(box(at(0.8), at(12.8), at(21), at(21.4)), {
    colors: PALE,
    light: (x) => 0.24 + 0.16 * Math.sin((x / at(21.8)) * Math.PI),
    unlit: 0.6,
    cut: bricks(124, 62, 6),
    lead: 5,
    inner: 2.6,
  })
  for (const [x, y] of [
    [9.4, 19.4],
    [17.6, 21.6],
    [13.4, 28.6],
  ]) {
    cut(arch(at(x), at(y), at(1.5), at(3)), {
      ...WOOD,
      light: 0.42,
      cut: fan(at(x), at(y - 1.6), 14),
      lead: 6,
    })
    cut(arch(at(x), at(y - 0.2), at(1), at(2.5)), {
      colors: ["#5078b8", "#5c84c4"],
      light: 0.68,
      unlit: 0.42,
      shines: true,
      cut: strips(0.6, 34),
      lead: 5,
    })
  }
  // Planks on beams, for the landing and for the trapdoor
  for (const x of [1.4, 4, 6.6]) board(cut, [x, 22.3, 0.5, 0.6], WOOD)
  board(cut, [1, 22, 7, 0.4], { ...WOOD, light: 0.54 })
  for (const x of [14.3, 18.2]) board(cut, [x, 12.3, 0.5, 0.6], WOOD)
  board(cut, [14, 12, 5, 0.4], { ...WOOD, light: 0.54 })
  // The gate to the yard
  cut(arch(at(22), at(34), at(2.4), at(4)), {
    colors: ["#2a2e58"],
    light: 0.3,
    unlit: 0.62,
    cut: fan(at(22), at(32), 9),
    lead: 6,
  })
  // His plates, and hers: they kept score on the wall.
  for (let i = 0; i < 9; i += 1) {
    const x = 2.2 + i * 0.62
    beam(cut, [x, 16.6, x + 0.1, 17.8], 0.09, {
      colors: ["#c8c4dc"],
      light: 0.5,
    })
    if (i % 5 === 4)
      beam(cut, [x - 2.7, 17.7, x + 0.3, 16.8], 0.09, {
        colors: ["#c8c4dc"],
        light: 0.5,
      })
  }
}

/** Under the rubble: a way that was a hall. */
const hall = (cut: Cutter) => {
  cut(box(at(57.6), at(29.6), at(38.4), at(4.6)), {
    colors: PALE,
    light: 0.32,
    unlit: 0.6,
    cut: bricks(118, 58, 2),
    lead: 5,
    inner: 2.6,
  })
  for (const x of [63.6, 71, 78.4, 85.8]) {
    cut(arch(at(x), at(34), at(4.6), at(3.7)), {
      colors: ["#3a3e6c", "#424676"],
      light: 0.34,
      unlit: 0.62,
      cut: fan(at(x), at(32.4), 20),
      lead: 6,
      inner: 2.4,
    })
    cut(arch(at(x), at(34), at(3.5), at(3.1)), {
      colors: ["#262a52"],
      light: 0.3,
      unlit: 0.62,
      cut: strips(Math.PI / 2, 56),
      lead: 5,
      inner: 2.2,
    })
  }
}

/** What fell off the right tower, piled up to climb on. */
const block = (cut: Cutter) => {
  for (const [x, y, w, h, i] of [
    [53, 31, 4, 1.5, 0],
    [53.2, 32.5, 1.9, 1.5, 1],
    [55.1, 32.5, 1.8, 1.5, 2],
  ]) {
    cut(cells([x, y, x + w, y, x + w - 0.08, y + h, x + 0.06, y + h]), {
      colors: PALE,
      light: 0.46,
      unlit: 0.64,
      cut: shards(74, i),
      lead: 6.5,
    })
  }
  // The flags are still up: a spoon on the one, a fork on the other.
  for (const [x, y, way] of [
    [2.8, 12, 1],
    [90.6, 12, -1],
  ]) {
    beam(cut, [x, y, x, y - 5.4], 0.16, WOOD)
    cut(
      cells([
        x,
        y - 5.3,
        x + way * 1.7,
        y - 5.1,
        x + way * 3.5,
        y - 5.3,
        x + way * 2.9,
        y - 4.4,
        x + way * 3.5,
        y - 3.6,
        x + way * 1.7,
        y - 3.5,
        x,
        y - 3.6,
      ]),
      {
        colors: way > 0 ? ["#4f8f98", "#5a9ca4"] : ["#8a6ab4", "#9676c0"],
        light: 0.52,
        unlit: 0.62,
        cut: strips(Math.PI / 2 - 0.2, 42),
        lead: 6,
      },
    )
    const middle = x + way * 1.5
    beam(cut, [middle - 0.6, y - 4.45, middle + 0.5, y - 4.45], 0.1, {
      colors: ["#e8e4cc"],
      light: 0.62,
    })
    if (way > 0) {
      cut(ellipse(at(middle - 0.62), at(y - 4.45), 16, 11, 12), {
        colors: ["#e8e4cc"],
        light: 0.62,
        lead: 3,
      })
    } else {
      for (const v of [-0.18, 0, 0.18]) {
        beam(
          cut,
          [middle + 0.4, y - 4.45 + v, middle + 0.86, y - 4.45 + v],
          0.07,
          { colors: ["#e8e4cc"], light: 0.62 },
        )
      }
    }
  }
}

export const twinTowers: Character = {
  hues: {
    wall: ["#26407c", "#2c4886", "#203670"],
    column: ["#565c8a"],
    niche: ["#34508e"],
    deep: ["#16244e"],
  },
  stone: ["#4e5270", "#585c7c", "#444864", "#626688"],
  stoneCut: bricks(132, 66, 3),
  window: null,
  shine: MOON,
  sun: { x: at(56), y: -420 },
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  hasRoses: false,
  back: waking((cut) => {
    sky(cut)
    town(cut)
    post(cut)
    hoist(cut)
    tower(cut)
    hall(cut)
    block(cut)
  }),
}
