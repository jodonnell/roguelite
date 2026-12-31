import { bricks, fan, shards, strips } from "../cuts"
import { box, ellipse, limb, type Points } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, board, cells } from "./joinery"

const STEEL = ["#5c7194", "#54688a", "#667c9e", "#4d607f"]
const DEEP = ["#2a3352", "#303a5a", "#26304c"]
const BRASS = { colors: ["#9a7234", "#a87e3a", "#8a6630"], light: 0.5 }
const THRONE = { colors: ["#6a2c4a", "#743452", "#5e2846"], light: 0.4 }
const MIDDLE = 16
const HALO = { x: at(16), y: at(9.6) }

const plate = (
  cut: Cutter,
  points: Points,
  light = 0.44,
  size = 84,
  isSoft = false,
) =>
  cut(points, {
    colors: STEEL,
    light,
    unlit: 0.7,
    cut: shards(size, 3),
    lead: 7,
    inner: 2.8,
    isSoft,
  })

/** The same on both sides of him. */
const both = (points: readonly number[], way: number) =>
  cells(points.map((v, i) => (i % 2 ? v : MIDDLE + v * way)))

/** The edge of each piece of armor is bound in brass, and holds a hero. */
const rim = (cut: Cutter, from: number, to: number, y: number) =>
  board(cut, [from, y, to - from, 0.4], { ...BRASS, light: 0.56 })

const throne = (cut: Cutter) => {
  // Its back goes up behind him to a sun with a face that nobody has polished.
  cut(
    cells([
      8, 34, 8, 14.6, 9.4, 9, 12, 5.4, 20, 5.4, 22.6, 9, 24, 14.6, 24, 34,
    ]),
    {
      colors: THRONE.colors,
      light: 0.36,
      unlit: 0.7,
      cut: strips(Math.PI / 2, 126),
      lead: 7,
    },
  )
  for (const way of [-1, 1]) {
    const x = MIDDLE + way * 8.6
    // Its posts, with a knob to sit on for whoever is small enough
    board(cut, [x - 0.45, 14.4, 0.9, 19.6], { ...BRASS, light: 0.42 })
    cut(both([7, 14, 10, 14, 9.6, 14.9, 7.4, 14.9], way), {
      colors: BRASS.colors,
      light: 0.54,
      cut: strips(0, 60),
      lead: 5.5,
    })
  }
}

/** His sword stands on its point beside him. It has been too heavy for a while now. */
const sword = (cut: Cutter) => {
  cut(cells([4.3, 22.8, 6.7, 22.8, 6.5, 32, 5.5, 34, 4.5, 32]), {
    colors: STEEL,
    light: 0.5,
    unlit: 0.72,
    cut: (x, y) => (x < at(5.5) ? 0 : 1) + Math.floor(y / 150) * 2,
    lead: 7,
  })
  // Grip and pommel: a lion that has bitten into something hard
  board(cut, [5.05, 19.4, 0.9, 2.8], { colors: THRONE.colors, light: 0.46 })
  cut(ellipse(at(5.5), at(19.9), 74, 54, 20), {
    colors: BRASS.colors,
    light: 0.48,
    unlit: 0.72,
    cut: fan(at(5.5), at(19.9), 10),
    lead: 6,
  })
  for (const way of [-1, 1]) {
    cut(ellipse(at(5.5 + way * 0.42), at(19.85), 8, 9, 10), {
      colors: DEEP,
      light: 0.2,
      lead: 2,
    })
    // The guard gets thicker to its ends, which are paws.
    cut(ellipse(at(5.5 + way * 2.95), at(22.6), 34, 34, 16), {
      ...BRASS,
      light: 0.5,
      lead: 6,
    })
  }
  board(cut, [4, 19, 3, 0.4], { ...BRASS, light: 0.58 })
  board(cut, [2, 22, 7, 0.5], { ...BRASS, light: 0.58 })
  // His shield leans on the throne, with a hedgehog on it.
  cut(cells([7, 25, 11, 25, 11, 28.4, 9.8, 31, 9, 31.8, 8.2, 31, 7, 28.4]), {
    colors: ["#3e6a86", "#4a7690", "#36607c"],
    light: 0.44,
    unlit: 0.72,
    cut: fan(at(9), at(28), 12),
    lead: 7,
  })
  cut(
    cells([
      7.8, 28.9, 8, 28, 8.2, 28.2, 8.4, 27.4, 8.7, 27.9, 9, 27.1, 9.3, 27.9,
      9.7, 27.5, 9.7, 28.2, 10.3, 28.7, 9.8, 28.95,
    ]),
    { ...BRASS, light: 0.54, cut: strips(1.4, 26), lead: 4 },
  )
  board(cut, [7, 25, 4, 0.4], { ...BRASS, light: 0.58 })
}

const knight = (cut: Cutter) => {
  // Coat of mail between the plates
  cut(cells([11.4, 17, 20.6, 17, 20, 27.6, 12, 27.6]), {
    colors: DEEP,
    light: 0.4,
    unlit: 0.7,
    cut: bricks(30, 26, 5),
    lead: 6,
    inner: 2,
  })
  // The breastplate, open at a rusty seam: nothing in there but steps
  plate(
    cut,
    cells([11.2, 17.2, 20.8, 17.2, 21, 21.4, 19, 24.6, 13, 24.6, 11, 21.4]),
    0.46,
    104,
  )
  cut(cells([15.7, 17.6, 16.3, 17.6, 16.5, 24.4, 15.5, 24.4]), {
    colors: BRASS.colors,
    light: 0.5,
    cut: strips(Math.PI / 2, 64),
    lead: 5,
  })
  // A key hangs on his chest, to a door that they took with them.
  cut(ellipse(at(16), at(19.7), 44, 44, 20), { ...BRASS, light: 0.58 })
  cut(ellipse(at(16), at(19.7), 17, 17, 14), { colors: DEEP, light: 0.24 })
  board(cut, [15.82, 20.4, 0.36, 2.3], { ...BRASS, light: 0.58 })
  board(cut, [16.1, 21.7, 0.8, 0.3], { ...BRASS, light: 0.58 })
  board(cut, [16.1, 22.3, 0.6, 0.3], { ...BRASS, light: 0.58 })
  cut(cells([12, 24.6, 20, 24.6, 20.4, 27, 11.6, 27]), {
    ...BRASS,
    light: 0.42,
    cut: strips(0, 62),
    lead: 6,
  })
  rim(cut, 14, 18, 27)
  for (const way of [-1, 1]) {
    // Shoulder, thigh, knee, shin and boot
    plate(
      cut,
      both([2.8, 17.2, 7.2, 17.2, 7.6, 19.4, 6, 21.4, 3.9, 20.2], way),
      0.5,
      70,
    )
    plate(cut, both([1.4, 27.4, 6.6, 26.2, 7.2, 28.6, 2.2, 29.2], way), 0.42)
    plate(cut, both([2.8, 28.6, 6.4, 28.6, 6, 32, 3.2, 32], way), 0.42, 92)
    cut(ellipse(at(MIDDLE + way * 4.6), at(29), 96, 62, 22), {
      colors: STEEL,
      light: 0.52,
      unlit: 0.7,
      cut: fan(at(MIDDLE + way * 4.6), at(29), 9, [36]),
      lead: 7,
    })
    plate(
      cut,
      both([2.8, 31.2, 7, 31.2, 7.8, 32.6, 7.8, 34, 2.4, 34], way),
      0.48,
      66,
    )
    const [low, high] = way < 0 ? [9, 14] : [18, 23]
    rim(cut, low, high, 28)
    const [toe, heel] = way < 0 ? [9, 13] : [19, 23]
    rim(cut, toe, heel, 31)
    const [out, neck] = way < 0 ? [9, 13] : [19, 23]
    rim(cut, out, neck, 17)
  }
  // His left arm lies on the throne. The other is a piece of its own.
  cut(limb(cells([9.6, 19, 7.4, 22.6, 9.6, 26]), [50, 44, 38]), {
    colors: STEEL,
    light: 0.42,
    unlit: 0.7,
    cut: strips(Math.PI / 2, 58),
    lead: 7,
  })
  plate(cut, cells([9.2, 25.4, 11.8, 25.6, 12.6, 27.4, 10, 28]), 0.48, 40)
}

const helmet = (cut: Cutter) => {
  plate(cut, cells([13.6, 15, 18.4, 15, 19.2, 17, 12.8, 17]), 0.4, 60)
  plate(
    cut,
    cells([12.4, 15.4, 12, 12.6, 12.9, 11, 19.1, 11, 20, 12.6, 19.6, 15.4]),
    0.46,
    88,
  )
  // It is hollow, and quite comfortable.
  cut(cells([12.9, 15, 12.9, 12, 19.1, 12, 19.1, 15]), {
    colors: ["#5a3a5c", "#643f58", "#4e3458"],
    light: 0.44,
    unlit: 0.6,
    cut: shards(64, 11),
    lead: 6,
  })
  rim(cut, 13, 19, 15)
  rim(cut, 13, 19, 11)
  // The plume: three feathers that lean over each other to the right
  const red = ["#8a3a5a", "#7c3454", "#964264"]
  for (const [x1, y1, x2, y2, x3, y3] of [
    [16, 11, 16.6, 9.6, 20, 9.2],
    [16.6, 10.4, 17.8, 7, 23, 6.2],
    [18, 8.6, 20.4, 4.9, 26, 4.2],
  ]) {
    cut(
      limb(
        cells([x1, y1, x2, y2, (x2 + x3) / 2, y3 + 0.4, x3, y3 + 0.35]),
        [14, 30, 26, 6],
      ),
      {
        colors: red,
        light: 0.46,
        unlit: 0.7,
        cut: strips(0.9, 34),
        lead: 5,
      },
    )
  }
  for (const [from, to, y] of [
    [17, 20, 9],
    [19, 23, 6],
    [22, 26, 4],
  ]) {
    board(cut, [from, y, to - from, 0.3], { colors: red, light: 0.56 })
  }
}

/** Gold that lies about, from the days when more of it came in than went out. */
const heap = (cut: Cutter, x: number, wide: number, high: number) =>
  cut(
    cells([
      x - wide,
      34,
      x - wide * 0.5,
      34 - high * 0.7,
      x,
      34 - high,
      x + wide * 0.6,
      34 - high * 0.6,
      x + wide,
      34,
    ]),
    {
      colors: ["#96702c", "#a87c34", "#866226", "#b48a3c"],
      light: 0.46,
      unlit: 0.7,
      cut: bricks(44, 19, 7),
      lead: 5,
      inner: 2.2,
      isSoft: true,
    },
  )

export const guardedHoard: Character = {
  hues: {
    wall: ["#2c2a58", "#322e60", "#282a54", "#38305e"],
    column: ["#54487a", "#4c4474"],
    niche: ["#3a3a74", "#443a72"],
    deep: ["#1c1c42", "#222046"],
  },
  stone: ["#40375f", "#483d68", "#3a3358", "#50426c"],
  window: null,
  shine: HALO,
  sun: { x: at(6), y: -420 },
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  boards: ["#8fa2bc", "#9cafc6", "#8496b2"],
  hasRoses: false,
  back(cut) {
    // The niche: ribs that run together behind his head
    cut(box(0, 0, at(32), at(34)), {
      colors: ["#2c2c5e", "#323064", "#282a56", "#3a336a"],
      light: (x, y) =>
        0.26 +
        0.16 * Math.exp(-((x - HALO.x) ** 2 + (y - HALO.y) ** 2) / 300000),
      unlit: 0.62,
      cut: fan(HALO.x, HALO.y, 26, [at(6), at(10.5), at(15), at(20)]),
      inner: 2.4,
      lead: 5,
    })
    // A window like a shield behind him. All of the light comes past his helmet.
    cut(ellipse(HALO.x, HALO.y, at(8.6), at(7.9), 44), {
      colors: BRASS.colors,
      light: 0.44,
      cut: fan(HALO.x, HALO.y, 30),
      lead: 6,
    })
    cut(ellipse(HALO.x, HALO.y, at(8.1), at(7.4), 44), {
      colors: ["#c87a3c", "#d89048", "#b8683a", "#d8a458", "#a85a48"],
      light: 0.8,
      unlit: 0.36,
      shines: true,
      cut: fan(HALO.x, HALO.y, 15, [at(3), at(5), at(6.6)]),
      lead: 5.5,
      inner: 3,
    })
    // Banners of all whom he has outlasted
    for (const [x, top, long, color] of [
      [2.2, 14, 6.6, "#4a5a94"],
      [28.4, 13.4, 7.4, "#4e7a6c"],
      [27.2, 25.6, 0, "#000000"],
    ] as const) {
      if (long === 0) continue
      beam(cut, [x - 0.5, top, x + 2.1, top], 0.16, BRASS)
      cut(
        cells([
          x - 0.2,
          top,
          x + 1.8,
          top,
          x + 1.8,
          top + long,
          x + 0.8,
          top + long - 1,
          x - 0.2,
          top + long,
        ]),
        {
          colors: [color],
          light: 0.42,
          unlit: 0.7,
          cut: (px, py) => Math.floor((py - Math.abs(px - at(x + 0.8))) / 70),
          lead: 5,
        },
      )
    }
    throne(cut)
    sword(cut)
    heap(cut, 4.6, 3.4, 1.5)
    heap(cut, 16, 3, 1.1)
    heap(cut, 28.6, 2.2, 1.7)
    knight(cut)
    helmet(cut)
  },
}
