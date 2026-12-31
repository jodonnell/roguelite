import { fan, shards, strips } from "../cuts"
import { box, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, board, cells } from "./joinery"

const BOTTLE = ["#2c6a78", "#347684", "#285e70", "#3c808a"]
const INK = ["#2a2468", "#302a74", "#241f5c", "#38307e"]
const FEATHER = ["#7a9cb8", "#88a8c0", "#6c8eae", "#98b4c8"]
const LIGHT = { x: at(16), y: at(1.5) }

/** The shaft of the quill: from the ink on the left up through the neck. */
const shaftAt = (y: number) => 5.6 + (34 - y) * 0.48

/** Each barb that holds a hero: from, to, how high, and how far its end curls up. */
const BARBS = [
  [13, 18, 16, 0.2],
  [17, 20, 10, 1.1],
  [18, 22, 4, 0.1],
] as const

const quill = (cut: Cutter) => {
  // Its vane, wide in the middle, with a few gaps where it was chewed
  for (const way of [-1, 1]) {
    const edge = Array.from({ length: 13 }, (_, i) => {
      const y = 27.5 - i * 2.2
      const wide = 2.5 * Math.sin(((i + 0.6) / 13.4) * Math.PI) ** 0.6
      return [shaftAt(y) + way * wide, y - way * 0.6]
    })
    const spine = [27.5, 14, 1].flatMap((y) => [shaftAt(y), y])
    const back = [...edge].reverse().flat()
    cut(cells([...spine, ...back]), {
      colors: FEATHER,
      light: way < 0 ? 0.5 : 0.42,
      unlit: 0.66,
      cut: strips(way < 0 ? 0.95 : 2, 40),
      lead: 6,
      inner: 2.4,
    })
  }
  beam(cut, [shaftAt(33.2), 33.2, shaftAt(1), 1], 0.34, {
    colors: ["#c0b8a0", "#b0a894"],
    light: 0.56,
  })
  for (const [from, to, y, curl] of BARBS) {
    // A barb is joined to the shaft, and gets thin to the other side.
    const root = shaftAt(y + 0.6)
    cut(
      cells([
        from,
        y,
        to,
        y,
        to + 0.5,
        y - curl,
        to + 0.4,
        y + 0.3,
        root + 0.5,
        y + 1.5,
        root - 0.4,
        y + 1.4,
        from + 0.1,
        y + 0.4,
      ]),
      {
        colors: FEATHER,
        light: 0.58,
        unlit: 0.72,
        cut: fan(at(root), at(y + 1.6), 30),
        lead: 5.5,
      },
    )
  }
  // One is bent, and the ink that ran down it has set in drops.
  cut(cells([16, 7, 21, 7, 20.7, 7.6, 18.9, 8.1, 18.2, 8.7, 16.4, 7.7]), {
    colors: FEATHER,
    light: 0.58,
    unlit: 0.72,
    cut: strips(1.2, 36),
    lead: 5.5,
  })
  for (const [x, long] of [
    [16.6, 1.5],
    [19.4, 0.9],
    [20.3, 1.7],
  ]) {
    cut(limb(cells([x, 7.4, x, 7.4 + long]), [8, 13]), {
      colors: INK,
      light: 0.5,
      unlit: 0.72,
      lead: 4,
    })
  }
  // Below its feather it is bare, but for the rings of a pen that was cut often.
  for (const [from, to, y] of [
    [6, 9, 31],
    [8, 12, 28],
  ]) {
    const root = shaftAt(y)
    cut(
      cells([
        from,
        y,
        to,
        y,
        to - 0.4,
        y + 0.5,
        root,
        y + 1,
        from + 0.4,
        y + 0.5,
      ]),
      {
        colors: ["#8a6a5a", "#96745e"],
        light: 0.54,
        cut: strips(Math.PI / 2 - 0.6, 48),
        lead: 5.5,
      },
    )
  }
}

/** All first lines that he tried after the good one. They ran. */
const lines = (cut: Cutter) => {
  for (const [x, y, long, seed] of [
    [20.5, 20.6, 5.4, 1],
    [20.2, 21.9, 7.2, 2],
    [21, 23.2, 4.4, 3],
    [20.4, 24.5, 6.6, 4],
  ]) {
    const points = Array.from({ length: Math.round(long * 3) }, (_, i) => {
      const up = [0, -0.32, 0.1, -0.16, 0.22, -0.4, 0.06][(i * 3 + seed) % 7]
      return [x + i / 3, y + up]
    }).flat()
    cut(limb(cells(points), [5, 7, 4, 8, 5]), {
      colors: ["#1c2850"],
      light: 0.24,
      lead: 2,
    })
  }
}

const shelfOfGlass = (cut: Cutter, from: number, to: number, y: number) => {
  // A flaw that ran down the inside, and is as thick as an arm
  const wall = 31
  cut(
    cells([
      from,
      y,
      to,
      y,
      wall,
      y - 0.3,
      wall,
      y + 2.9,
      wall - 1.1,
      y + 2.1,
      to - 2.2,
      y + 1.15,
      from + 0.5,
      y + 0.7,
    ]),
    {
      colors: BOTTLE,
      light: 0.5,
      unlit: 0.66,
      cut: shards(50, y),
      lead: 6,
      isSoft: false,
    },
  )
}

const PAPER = ["#9a9478", "#a8a084", "#8c886e"]
/** The label has come off in tongues, which curl in and are stiff with old glue. */
const TONGUES = [
  [18, 24, 19, 25.6],
  [21, 26, 22, 28.4],
  [20, 26, 25, 28.4],
] as const
const tongue = (cut: Cutter, [from, to, y, root]: (typeof TONGUES)[number]) => {
  cut(cells([to - 0.6, y + 0.1, root, y - 1.1, root, y + 1.3, to - 1, y + 1]), {
    colors: PAPER,
    light: 0.4,
    unlit: 0.7,
    cut: strips(-0.3, 70),
    lead: 6,
  })
  cut(
    cells([
      from,
      y,
      to,
      y,
      to - 0.3,
      y + 0.9,
      from + 1.2,
      y + 0.7,
      from + 0.9,
      y + 1.3,
      from + 0.2,
      y + 1.2,
      from - 0.1,
      y + 0.6,
    ]),
    {
      colors: PAPER,
      light: 0.58,
      unlit: 0.72,
      cut: strips(Math.PI / 2, 74),
      lead: 6,
    },
  )
}

export const inkDrip: Character = {
  hues: {
    wall: ["#1e4456", "#224c5c", "#1c3c54", "#28545e"],
    column: ["#3c6a78"],
    niche: ["#2c5c78"],
    deep: ["#14283e", "#182e42"],
  },
  stone: BOTTLE,
  stoneCut: shards(104, 12),
  window: null,
  shine: { x: at(16), y: at(6) },
  sun: { x: at(24), y: -420 },
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  boards: ["#b0a0d0", "#bcacd8", "#a494c6"],
  hasRoses: false,
  back(cut) {
    // Light falls in by the neck, and gets green on its way down.
    cut(box(0, 0, at(32), at(36)), {
      colors: ["#24566a", "#2a6072", "#1f4a62", "#306a76"],
      light: (x, y) =>
        0.5 -
        0.24 * Math.min(1, y / at(26)) -
        0.08 * (Math.abs(x - at(16)) / at(16)),
      unlit: 0.6,
      cut: fan(LIGHT.x, at(-9), 46, [at(18), at(26), at(34), at(41)]),
      inner: 2.6,
    })
    cut(ellipse(LIGHT.x, at(0.6), at(11), at(3.6), 36), {
      colors: ["#9ac8c0", "#88bcb8", "#b0d4c0"],
      light: 0.78,
      unlit: 0.4,
      shines: true,
      cut: fan(LIGHT.x, at(-3), 40),
      lead: 5,
    })
    // The label, seen from behind
    cut(cells([19.4, 19, 28.6, 19, 29.6, 26, 19.4, 26]), {
      colors: ["#5a7478", "#647e7e", "#526c74"],
      light: 0.42,
      unlit: 0.64,
      cut: strips(0.02, 170),
      lead: 7,
    })
    lines(cut)
    // What is left of the ink stands in the bottom, and climbs up the glass.
    cut(
      cells([
        0.4, 36, 0.4, 28.4, 2.4, 29.6, 5, 30.4, 9, 30.7, 14, 30.4, 19, 30.9, 24,
        30.5, 28, 29.8, 31.6, 28.2, 31.6, 36,
      ]),
      {
        colors: INK,
        light: (_, y) => 0.46 - ((y - at(28)) / at(8)) * 0.16,
        unlit: 0.66,
        cut: (x, y) =>
          Math.floor((y + Math.sin(x / 130) * 16) / 52) * 50 +
          Math.floor((x + Math.floor(y / 52) * 77) / 210),
        lead: 7,
      },
    )
    quill(cut)
    // Wax that ran in from the seal, and set
    cut(
      cells([
        10, 7, 13, 7, 12.7, 7.4, 11.8, 7.7, 11.5, 8.6, 11.1, 7.9, 10.6, 8.2, 10,
        9.6,
      ]),
      {
        colors: ["#7a4468", "#8a4e74", "#6c3c5e"],
        light: 0.48,
        cut: shards(46, 3),
        lead: 6,
      },
    )
    // A thread that the glassblower drew too thick runs round the neck.
    cut(cells([19, 13, 22, 13, 24, 12.4, 24, 14.6, 21.4, 14, 19.3, 13.7]), {
      colors: BOTTLE,
      light: 0.54,
      unlit: 0.72,
      cut: shards(44, 5),
      lead: 6,
    })
    for (const one of TONGUES) tongue(cut, one)
    shelfOfGlass(cut, 25, 30, 31)
    shelfOfGlass(cut, 26, 31, 28)
    // Where the other pen hangs from the neck, by its clip
    beam(cut, [12.4, 3.4, 12.4, 12.4], 0.5, {
      colors: ["#7a3a4c", "#864454"],
      light: 0.5,
    })
    beam(cut, [12.4, 5.2, 10.2, 5.2], 0.2, {
      colors: ["#b08a44"],
      light: 0.54,
    })
    beam(cut, [10.2, 5.1, 10.2, 7.8], 0.2, {
      colors: ["#b08a44"],
      light: 0.54,
    })
    board(cut, [12.02, 11.4, 0.76, 0.7], { colors: ["#b08a44"], light: 0.56 })
  },
  front(cut) {
    // Outside of the bottle there is a desk by night.
    const night = {
      colors: ["#1a1a3c", "#1e1e44", "#181c38"],
      light: 0.24,
      unlit: 0.8,
      cut: shards(150, 8),
      lead: 9,
    }
    for (const way of [-1, 1]) {
      const x = (v: number) => 16 + way * v
      cut(
        cells([
          x(17),
          -1,
          x(14.6),
          -1,
          x(14.4),
          2.2,
          x(12.4),
          4.6,
          x(8.2),
          6,
          x(7.9),
          16.6,
          x(11),
          18.3,
          x(14),
          21,
          x(15.7),
          24.6,
          x(17),
          24.6,
        ]),
        night,
      )
      // A long shine down the glass of its neck
      cut(limb(cells([x(7.1), 6.6, x(6.95), 11, x(7.1), 15.8]), [3, 9, 3]), {
        colors: ["#a8d4d0"],
        light: 0.6,
        lead: 3,
      })
    }
  },
}
