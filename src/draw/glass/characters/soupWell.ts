import { bricks, fan, shards } from "../cuts"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import {
  at,
  beam,
  cells,
  glow,
  level,
  range,
  slab,
  UNDER_LIP,
  upright,
} from "./tools"

const WOOD = ["#7a5a3c", "#866444", "#6c5036"]
const COPPER = ["#d87434", "#e88640", "#c8642e", "#f0984c"]
const IRON = ["#40549c", "#4a60ac", "#36488c"]
const MOON = { x: 24.6, y: 6.9 }
const byMoon = glow(MOON.x, MOON.y, 13, 0.36, 0.66)

/** A wooden spoon, let into the side of the pot, that one can stand on. */
const spoon = (cut: Cutter, wall: number, end: number, row: number) => {
  const way = Math.sign(end - wall)
  beam(
    cut,
    [wall - way * 0.8, row + 0.42, end - way * 1.4, row + 0.42],
    [15, 11],
    {
      colors: WOOD,
      light: 0.54,
      cut: upright(130),
    },
  )
  cut(ellipse(at(end - way * 1.4), at(row + 0.44), at(1.35), 24), {
    colors: ["#8e6a48", "#987350"],
    light: 0.56,
    cut: level(16),
    lead: 5,
  })
}

/** A dresser with plates on it, and with its top and one shelf to stand on. */
const dresser = (
  cut: Cutter,
  [left, top, right]: readonly [number, number, number],
  shelves: readonly number[],
) => {
  slab(cut, [left, top, right, 16], {
    colors: ["#26305e", "#2c386a"],
    light: 0.36,
    cut: upright(66),
    inner: 2.2,
  })
  for (const row of [top, ...shelves, 15.6]) {
    slab(cut, [left - 0.1, row, right + 0.1, row + 0.42], {
      colors: WOOD,
      cut: upright(110),
    })
  }
  for (const x of [left, right - 0.36]) {
    slab(cut, [x, top + 0.4, x + 0.36, 16], { colors: WOOD, cut: level(120) })
  }
  shelves.concat(15.6).forEach((row, i) =>
    range(left + 1.2, right - 1.2, 1.5).forEach((x, n) => {
      const colors = [
        ["#2e9cc4", "#3cacd0"],
        ["#d070b0", "#dc7ebc"],
        ["#44b070", "#50bc7c"],
      ][(i + n) % 3]
      cut(ellipse(at(x), at(row - 0.62), 36), {
        colors,
        light: 0.5,
        cut: fan(at(x), at(row - 0.62), 8, [17]),
        inner: 2.4,
        lead: 4.4,
      })
    }),
  )
}

const placed = (x: number, y: number, size: number, form: readonly number[]) =>
  cells(...form.map((value, i) => (i % 2 ? y : x) + value * size))

/** What the soup was made of, each time. It has dried on where it was last stirred. */
const LEFT_OVER: readonly ((cut: Cutter) => void)[] = [
  // A carrot
  (cut) => {
    for (const lean of [-0.16, 0.02, 0.2])
      cut(
        placed(20.9, 18.3, 1, [
          0,
          0.3,
          lean * 3 - 0.14,
          -0.3,
          lean * 4.6,
          -0.86,
          lean * 3 + 0.16,
          -0.3,
        ]),
        { colors: ["#4aa84c"], light: 0.6, isSoft: true, lead: 4 },
      )
    cut(
      placed(
        20.9,
        18.3,
        1,
        [-0.5, 0.3, 0, 0.14, 0.5, 0.3, 0.34, 1.5, -0.1, 2.9, -0.36, 1.5],
      ),
      {
        colors: ["#ffa03c", "#ffb04c"],
        light: 0.66,
        cut: level(40),
        isSoft: true,
        lead: 5,
      },
    )
  },
  // An onion, cut in two
  (cut) => {
    for (const [size, light] of [
      [1.25, 0.56],
      [0.86, 0.66],
      [0.45, 0.76],
    ])
      cut(ellipse(at(10.6), at(21.6), at(size), at(size * 0.9)), {
        colors: ["#e8c8e4", "#dcb4d8"],
        light,
        cut: fan(at(10.6), at(21.6), 9),
        lead: 4,
      })
  },
  // A fish, as far as there is one left
  (cut) => {
    const bone = { colors: ["#f0dcc8"], light: 0.62, lead: 4 }
    beam(cut, [19.4, 25.6, 23.2, 25], [5, 4], bone)
    for (const i of range(0, 4))
      beam(
        cut,
        [20.2 + i * 0.56, 24.8 + i * 0.04, 20 + i * 0.56, 26.1 - i * 0.14],
        [3, 5, 3],
        bone,
      )
    cut(placed(19, 25.6, 1, [0.5, -0.62, -0.5, 0.1, -0.2, 0.4, 0.5, 0.6]), {
      ...bone,
      isSoft: true,
    })
    cut(placed(23.3, 25, 1, [-0.2, 0, 0.55, -0.66, 0.4, 0, 0.66, 0.5]), bone)
    cut(ellipse(at(19.1), at(25.5), 7), { colors: IRON, light: 0.3, lead: 3 })
  },
  // Peas that never left home
  (cut) => {
    cut(
      placed(
        10.6,
        27.5,
        1.5,
        [-1.2, -0.2, -0.5, 0.36, 0.5, 0.36, 1.2, -0.3, 0.5, -0.2, -0.5, -0.24],
      ),
      { colors: ["#3c9a48"], light: 0.56, isSoft: true, lead: 5 },
    )
    for (const i of range(-1, 1))
      cut(ellipse(at(10.6 + i * 0.74), at(27.6), at(0.36)), {
        colors: ["#8cd858"],
        light: 0.66,
        lead: 4,
      })
  },
]

/** Soup of the Day: a kitchen under a dome, whose floor is a pot. */
export const soupWell: Character = {
  hues: {
    wall: ["#5c2c84", "#683490", "#522678", "#74409c"],
    column: ["#8a58b4", "#9662c0"],
    niche: ["#6a3c94", "#7444a0"],
    deep: ["#341a50", "#3c205a"],
  },
  stone: ["#2f4048", "#374a50", "#2a3840", "#41524e"],
  window: null,
  shine: { x: at(MOON.x), y: at(MOON.y) },
  sun: { x: at(34), y: -300 },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  back(cut) {
    slab(cut, [0, 0, 32, 17], {
      colors: ["#6c34a0", "#783cac", "#602c92", "#8648b8"],
      light: byMoon,
      unlit: 0.62,
      cut: bricks(74, 74, 3),
      inner: 2.4,
    })
    // The evening looks in, with a carrot for a moon.
    cut(ellipse(at(MOON.x), at(MOON.y), at(2.5)), {
      colors: WOOD,
      light: 0.55,
      cut: fan(at(MOON.x), at(MOON.y), 14),
      lead: 6,
    })
    cut(ellipse(at(MOON.x), at(MOON.y), at(2.1)), {
      colors: ["#2f86e0", "#3e96ec", "#58a8f4"],
      light: 0.8,
      unlit: 0.42,
      shines: true,
      cut: fan(at(MOON.x), at(MOON.y), 9, [at(1.1)]),
      lead: 5,
    })
    cut(cells(23.4, 5.6, 25, 5.9, 25.9, 7, 25.8, 8.6, 24.9, 7.4), {
      colors: ["#ffb45c", "#ffc678"],
      light: 1,
      unlit: 0.5,
      shines: true,
      isSoft: true,
      cut: shards(38, 3),
      lead: 5,
    })
    dresser(cut, [8.2, 7, 13.8], [10, 13])
    dresser(cut, [16.2, 10, 21.8], [13])
    // Pans hang from the rack, which hangs from the dome.
    slab(cut, [13, 4.1, 19, 4.5], { colors: IRON, cut: upright(90) })
    for (const x of [13.5, 18.5])
      beam(cut, [x, 0.9, x, 4.2], 5, { colors: IRON, lead: 3.4 })
    for (const [x, size] of [
      [14.6, 0.62],
      [16.2, 0.8],
      [17.8, 0.55],
    ]) {
      beam(cut, [x, 4.5, x, 5.3], 4, { colors: IRON, lead: 3 })
      cut(ellipse(at(x), at(5.2 + size), at(size)), {
        colors: COPPER,
        light: 0.5,
        cut: fan(at(x), at(5.2 + size), 7, [at(size * 0.5)]),
        lead: 4.6,
      })
    }

    // The pot, from inside, with rings where the soup once stood
    slab(cut, [6, 16.4, 26, 34.4], {
      colors: ["#c8582c", "#d86a34", "#b84c2c", "#e47c3c"],
      // It is hottest at the bottom, and shines in the middle as copper does.
      light: (x, y) =>
        0.2 +
        0.16 * Math.exp(-((x - at(16)) ** 2) / at(6) ** 2) +
        0.34 * Math.max(0, (y / 1080 - 0.95) * 1.1),
      unlit: 0.62,
      cut: (x, y) =>
        Math.floor(y / 178) * 40 +
        Math.floor((x + (Math.floor(y / 178) % 2) * 60) / 120) +
        9,
      inner: 3,
    })
    for (const paint of LEFT_OVER) paint(cut)
    for (const row of [20.8, 26.7, 32.5]) {
      slab(cut, [6, row, 26, row + 0.3], {
        colors: COPPER,
        light: 0.42,
        cut: upright(150),
      })
      for (const x of range(8, 24, 2)) {
        cut(ellipse(at(x), at(row + 0.15), 9), {
          colors: ["#d09258"],
          light: 0.5,
          lead: 3,
        })
      }
    }
    spoon(cut, 7, 14, 19)
    spoon(cut, 25, 17, 22)
    spoon(cut, 7, 14, 25)
    spoon(cut, 25, 17, 28)
    spoon(cut, 7, 14, 31)
    // The lid's place is a grate, for whoever stirs.
    for (const x of range(7.8, 24.2, 1.8)) {
      beam(cut, [x, 16.3, x, 16.8], [8, 5], { colors: IRON, lead: 3.4 })
    }
  },
  front(cut) {
    const metal = {
      colors: COPPER,
      light: (_: number, y: number) => 0.38 + 0.12 * Math.sin(y / 90),
      unlit: 0.7,
      cut: level(140),
      lead: 6,
    }
    slab(cut, [5.7, 17, 7, 34.9], metal)
    slab(cut, [25, 17, 26.3, 34.9], metal)
    slab(cut, [7, 34 + UNDER_LIP, 25, 34.9], {
      ...metal,
      light: 0.4,
      cut: upright(160),
    })
    for (const [from, to] of [
      [4.9, 7],
      [25, 27.1],
    ]) {
      slab(cut, [from, 16 + UNDER_LIP, to, 17], { ...metal, light: 0.54 })
    }
    // What keeps it warm
    range(0, 8).forEach((i) => {
      const x = 7.4 + i * 2.15
      const high = 0.7 + (i % 3) * 0.14
      cut(
        cells(
          x - 0.6,
          36,
          x - 0.5,
          35.6,
          x + 0.1,
          36 - high,
          x + 0.5,
          35.6,
          x + 0.6,
          36,
        ),
        {
          colors: ["#e09a3c", "#f0b04c"],
          light: 0.6,
          unlit: 0.7,
          isSoft: true,
          lead: 4,
        },
      )
    })
  },
}
