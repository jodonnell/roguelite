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
const COPPER = ["#a8623e", "#b87246", "#965238", "#c4824e"]
const IRON = ["#3c4668", "#465078", "#343e5c"]
const MOON = { x: 24.6, y: 6.9 }
const byMoon = glow(MOON.x, MOON.y, 12, 0.24, 0.56)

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
    colors: ["#2c3448", "#323c50"],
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
        ["#5f8ea4", "#6c9aac"],
        ["#8a7a9c", "#9686a6"],
        ["#6c9474", "#78a080"],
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

/** Soup of the Day: a kitchen under a dome, whose floor is a pot. */
export const soupWell: Character = {
  hues: {
    wall: ["#2c4050", "#33485a", "#293a4c", "#3a4e5c"],
    column: ["#4c6070", "#566a78"],
    niche: ["#36505e", "#3e5866"],
    deep: ["#1e2c3a", "#233242"],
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
      colors: ["#33505e", "#3b5a66", "#2e4858", "#46626a"],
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
      colors: ["#4f7ab0", "#5e8abc", "#7298c4"],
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
      colors: ["#6a4438", "#74503e", "#5e3c36", "#805a42"],
      light: (x, y) =>
        0.26 +
        0.2 * Math.abs(Math.cos(x / 330)) +
        0.1 * Math.max(0, y / 1080 - 1),
      unlit: 0.62,
      cut: (x, y) =>
        Math.floor(y / 178) * 40 +
        Math.floor((x + (Math.floor(y / 178) % 2) * 60) / 120) +
        9,
      inner: 3,
    })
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
