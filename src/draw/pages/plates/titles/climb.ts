import { bricks, fan, shards, strips } from "@/src/draw/glass/cuts"
import {
  arch,
  box,
  ellipse,
  lancet,
  limb,
  type Points,
} from "@/src/draw/glass/shapes"
import type { Plate } from "../plate"
import { starAt } from "../wall"
import { cutWord } from "./name"

/** The rooms of the tower, from the ground up. Its floors don't quite lie on each other. */
export const ROOMS = [
  {
    x: 1380,
    floor: 956,
    half: 330,
    ladder: 1610,
    colors: ["#2a9a9e", "#2f86a8", "#35b09a"],
  },
  {
    x: 1352,
    floor: 790,
    half: 300,
    ladder: 1150,
    colors: ["#c4588e", "#d8708a", "#a8509a"],
  },
  {
    x: 1404,
    floor: 624,
    half: 290,
    ladder: 1590,
    colors: ["#4fa85a", "#7ab24a", "#3a9a72"],
  },
  {
    x: 1366,
    floor: 458,
    half: 250,
    ladder: 1216,
    colors: ["#f0865a", "#f5a04e", "#e0746a"],
  },
] as const
const HIGH = 150
/** The floor that the bell hangs over. */
export const TOP = { x: 1380, floor: 292, half: 190 }
export const BELL = { x: 1380, y: 176 }

const GOLD = ["#ffd564", "#ffc23e", "#f5ae32"]
const STONE = ["#3a3478", "#443a82", "#33407e", "#4a3a7a"]

const bellAt = (x: number, y: number, s: number): Points => [
  x - 54 * s,
  y + 56 * s,
  x - 40 * s,
  y + 30 * s,
  x - 34 * s,
  y - 14 * s,
  x - 18 * s,
  y - 42 * s,
  x + 18 * s,
  y - 42 * s,
  x + 34 * s,
  y - 14 * s,
  x + 40 * s,
  y + 30 * s,
  x + 54 * s,
  y + 56 * s,
]

/** A tower that is cut open: each room is dark until somebody has been there. */
export const climbTitle: Plate = {
  sun: { x: 1380, y: -500 },
  draw(on) {
    const sky = on("sky")
    sky(box(0, 0, 1920, 1080), {
      colors: ["#22307e", "#2a2c78", "#1f3f86", "#33307e", "#2b3a8e"],
      light: 0.52,
      unlit: 0.5,
      cut: fan(BELL.x, BELL.y, 15, [250, 470, 720, 1000, 1300]),
      lead: 6,
      inner: 2.4,
    })
    // It is day around the bell, once that is found.
    for (const [size, colors, light] of [
      [700, ["#5a4aa6", "#6a4aa6", "#4a52a8"], 0.7],
      [520, ["#a8549e", "#b85a98", "#8a4ea2"], 0.85],
      [360, ["#ee7a7e", "#f58e68", "#dc6a8a"], 1.05],
    ] as const) {
      on("dawn")(ellipse(BELL.x, BELL.y, size, size, 60), {
        colors,
        light,
        unlit: 0.3,
        cut: fan(BELL.x, BELL.y, 22),
        lead: 6,
      })
    }
    for (const [x, y, size] of [
      [96, 96, 13],
      [610, 92, 16],
      [1010, 226, 12],
      [872, 360, 9],
      [70, 560, 11],
      [1810, 420, 15],
      [1742, 130, 11],
      [1858, 700, 10],
      [930, 690, 12],
    ]) {
      on("stars")(starAt(x, y, size), {
        colors: ["#fff3c4"],
        light: 1.1,
        unlit: 0.3,
        lead: 4,
      })
    }

    const land = on("land")
    land(
      [0, 1080, 0, 1010, 260, 1030, 700, 1036, 960, 980, 1920, 940, 1920, 1080],
      {
        colors: ["#245a72", "#2a6a72", "#264f7a"],
        light: 0.5,
        unlit: 0.45,
        cut: shards(110, 4),
        isSoft: true,
        lead: 7,
      },
    )

    // The roof, and the belfry under it
    const tower = on("tower")
    const { x, floor, half } = TOP
    tower([x - half - 46, 92, x - 20, -90, x + 20, -90, x + half + 46, 92], {
      colors: ["#8a4a9e", "#a0509a", "#74489e"],
      light: 0.75,
      unlit: 0.4,
      cut: bricks(74, 34),
      lead: 7,
    })
    on("top")(box(x - half, 92, half * 2, floor - 92), {
      colors: ["#ffc25a", "#ffb04a", "#ffd070", "#f59a56"],
      light: 0.95,
      unlit: 0.14,
      cut: fan(BELL.x, BELL.y, 16, [96]),
      shines: true,
      lead: 7,
    })
    for (const side of [-1, 1]) {
      tower(box(x + side * (half - 8) - 20, 92, 40, floor - 92), {
        colors: STONE,
        light: 0.6,
        unlit: 0.5,
        cut: bricks(4000, 50),
        lead: 7,
      })
    }
    on("top")(box(x - 8, 92, 16, 50), { colors: GOLD, light: 0.8, unlit: 0.4 })
    on("top")(ellipse(x, BELL.y + 62, 16, 16, 16), {
      colors: GOLD,
      light: 1,
      unlit: 0.4,
      lead: 5,
    })
    on("top")(bellAt(BELL.x, BELL.y, 1.06), {
      colors: ["#58c8d0", "#7adcd8", "#4aaed0"],
      light: 1.1,
      unlit: 0.42,
      cut: (px, py) =>
        (px < x - 14 ? 0 : px < x + 14 ? 1 : 2) + (py < BELL.y + 22 ? 0 : 3),
      lead: 7,
      shines: true,
    })

    ROOMS.forEach((room, i) => {
      const { colors } = room
      const left = room.x - room.half
      const wide = room.half * 2
      const top = room.floor - HIGH
      tower(box(left - 26, top - 16, wide + 52, HIGH + 30), {
        colors: STONE,
        light: 0.62,
        unlit: 0.5,
        cut: bricks(58, 41, i + 2),
        lead: 8,
      })
      const inside = on(`room ${i}`)
      // Its window is at the side to which one goes.
      const way = room.ladder > room.x ? -1 : 1
      const glass = { x: room.x + way * 40, y: top + 66 }
      inside(box(left, top, wide, HIGH), {
        colors,
        light: 0.66,
        unlit: 0.1,
        cut: fan(glass.x, glass.y, 13, [74, 190]),
        lead: 7,
      })
      const pane = {
        colors: ["#fff0b8", "#ffe28a", "#ffd870"],
        light: 1.25,
        unlit: 0.14,
        shines: true,
        lead: 5,
      }
      const foot = glass.y + 46
      if (i === 0) {
        for (const side of [-1, 1])
          inside(lancet(glass.x + side * 30, foot, 44, 92), {
            ...pane,
            cut: strips(Math.PI / 2, 31),
          })
      } else if (i === 1) {
        inside(ellipse(glass.x, glass.y, 50, 50, 32), {
          ...pane,
          cut: fan(glass.x, glass.y, 8, [18]),
        })
      } else if (i === 2) {
        inside(arch(glass.x, foot, 96, 94), {
          ...pane,
          cut: fan(glass.x, foot - 46, 10, [20]),
        })
      } else {
        inside(starAt(glass.x, glass.y, 42), pane)
      }
    })

    // What one climbs by goes through the floor above.
    const wood = { colors: ["#ffdf9a", "#e8c07a"], light: 0.9, unlit: 0.4 }
    ROOMS.forEach((room, i) => {
      const above = ROOMS[i + 1]?.floor ?? TOP.floor
      const high = room.floor - above
      const climbed = on(`room ${i}`)
      climbed(box(room.ladder - 34, above, 68, 18), {
        colors: [room.colors[1]],
        light: 0.5,
        unlit: 0.2,
        lead: 5,
      })
      for (const side of [-1, 1])
        climbed(box(room.ladder + side * 22 - 4, above - 12, 8, high + 12), {
          ...wood,
          lead: 4,
        })
      for (let y = above + 12; y < room.floor - 8; y += 22)
        climbed(box(room.ladder - 24, y, 48, 6), { ...wood, lead: 3.4 })
    })
    ;[...ROOMS, TOP].forEach(({ x: middle, half: across, floor: y }, i) => {
      // There is a hole in it where one comes up from below.
      const hole = i > 0 ? ROOMS[i - 1].ladder : -Infinity
      const [from, to] = [middle - across - 34, middle + across + 34]
      const lip = {
        colors: GOLD,
        light: 0.95,
        unlit: 0.42,
        cut: strips(0, 52),
        lead: 5,
      }
      if (hole < from) tower(box(from, y, to - from, 14), lip)
      else {
        tower(box(from, y, hole - 34 - from, 14), lip)
        tower(box(hole + 34, y, to - hole - 34, 14), lip)
      }
    })

    // The door that they go in by, and the way to it
    on("room 0")(
      arch(ROOMS[0].x - ROOMS[0].half - 6, ROOMS[0].floor, 74, 128),
      {
        colors: ["#ffcf5a", "#ffe28a"],
        light: 1.1,
        unlit: 0.5,
        cut: (px) => (px < ROOMS[0].x - ROOMS[0].half - 6 ? 0 : 1),
        lead: 7,
      },
    )
    land(limb([1030, 966, 990, 988, 1020, 1030, 960, 1090], [12, 22, 40, 62]), {
      colors: ["#ffd98a", "#f5c46a"],
      light: 0.7,
      unlit: 0.4,
      cut: bricks(4000, 26),
      isSoft: true,
      lead: 6,
    })

    const name = on("name")
    cutWord(name, "The", { x: 222, y: 236, size: 170 })
    cutWord(name, "Glass", { x: 456, y: 470, size: 344 })
    cutWord(name, "Belfry", { x: 494, y: 712, size: 344 })
  },
}
