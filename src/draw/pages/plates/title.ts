import { bricks, fan, shards, strips } from "@/src/draw/glass/cuts"
import { arch, box, ellipse, limb } from "@/src/draw/glass/shapes"
import { type Plate, turnAt } from "./plate"
import { cutFrame, cutPanel, cutWall, within } from "./wall"

/** The sill of the window, with the ways on in a row: nothing stands behind it. */
export const TITLE_SILL = { x: 960, y: 1006, width: 1270, height: 54 }

const SUN = { x: 960, y: 660 }
/** The sky, from the outside to the sun. */
const SKY: readonly (readonly [number, readonly string[], number])[] = [
  [720, ["#3d3f9e", "#4a3f9a", "#345a9e"], 0.62],
  [560, ["#7a4a9e", "#8a4a92", "#64509e"], 0.68],
  [440, ["#c4587e", "#d46a72", "#b4508a"], 0.74],
  [330, ["#f0865a", "#f59a56", "#e8745e"], 0.82],
  [225, ["#ffc25a", "#ffb04a", "#ffd070"], 0.95],
]

type Piece = Readonly<{
  x: number
  y: number
  w: number
  h: number
  angle: number
  colors: readonly string[]
  top: "roof" | "teeth" | "stair" | "none"
  windows: readonly (readonly [number, number])[]
  hasDoor?: boolean
}>

const PLUM = ["#4a3a8a", "#574296", "#3f3a80"]
const SLATE = ["#3a5a92", "#46689e", "#335086"]
const HEATHER = ["#7a4a8e", "#8a5496", "#6c4286"]

/** The castle, just as it is dealt out anew. Nothing of it stands where it did. */
const PIECES: readonly Piece[] = [
  {
    x: 622,
    y: 566,
    w: 112,
    h: 150,
    angle: -0.16,
    colors: SLATE,
    top: "roof",
    windows: [[0, -84]],
  },
  {
    x: 668,
    y: 754,
    w: 132,
    h: 138,
    angle: 0.07,
    colors: PLUM,
    top: "teeth",
    windows: [
      [-28, -78],
      [28, -78],
    ],
  },
  {
    x: 832,
    y: 726,
    w: 146,
    h: 176,
    angle: -0.05,
    colors: HEATHER,
    top: "stair",
    windows: [[0, -106]],
    hasDoor: true,
  },
  {
    x: 806,
    y: 478,
    w: 104,
    h: 118,
    angle: 0.12,
    colors: PLUM,
    top: "roof",
    windows: [[0, -66]],
  },
  {
    x: 968,
    y: 548,
    w: 150,
    h: 172,
    angle: 0.03,
    colors: SLATE,
    top: "roof",
    windows: [
      [-34, -96],
      [34, -96],
    ],
  },
  {
    x: 996,
    y: 758,
    w: 138,
    h: 158,
    angle: 0.04,
    colors: PLUM,
    top: "teeth",
    windows: [],
    hasDoor: true,
  },
  {
    x: 1138,
    y: 500,
    w: 100,
    h: 128,
    angle: -0.1,
    colors: HEATHER,
    top: "teeth",
    windows: [[0, -72]],
  },
  {
    x: 1160,
    y: 712,
    w: 142,
    h: 156,
    angle: -0.06,
    colors: SLATE,
    top: "roof",
    windows: [
      [-30, -88],
      [30, -88],
    ],
  },
  {
    x: 1306,
    y: 604,
    w: 106,
    h: 146,
    angle: 0.17,
    colors: PLUM,
    top: "roof",
    windows: [[0, -82]],
  },
  {
    x: 1296,
    y: 770,
    w: 124,
    h: 116,
    angle: -0.08,
    colors: HEATHER,
    top: "stair",
    windows: [[0, -62]],
  },
]

/** What a castle that is slowly put together looks like, and who goes there. */
export const title: Plate = {
  sun: { x: 960, y: -900 },
  draw(on) {
    cutWall(on)
    const outline = arch(960, 1020, 1580, 964)
    cutFrame(on, "sky", arch(960, 1050, 1640, 1024))
    const inside = within(on, outline)
    const sky = inside("sky")
    sky(outline, {
      colors: ["#22307e", "#2a2c78", "#1f3f86", "#33307e"],
      light: 0.5,
      unlit: 0.2,
      cut: fan(SUN.x, SUN.y, 13, [1, 860, 1000]),
    })
    SKY.forEach(([size, colors, light], i) =>
      sky(ellipse(SUN.x, SUN.y, size, size * 0.94, 60), {
        colors,
        light,
        unlit: 0.18,
        cut: fan(SUN.x, SUN.y, 26 - i * 3),
        shines: i > 2,
        lead: 6,
      }),
    )
    sky(ellipse(SUN.x, SUN.y, 150, 150, 48), {
      colors: ["#fff0b8", "#ffe9a0"],
      light: 1.2,
      unlit: 0.24,
      cut: fan(SUN.x, SUN.y, 12, [62]),
      shines: true,
    })
    // Stars, before the sun has put them out
    for (const [x, y, size] of [
      [330, 520, 13],
      [420, 360, 17],
      [566, 236, 12],
      [1372, 230, 15],
      [1492, 372, 12],
      [1588, 500, 17],
      [286, 690, 11],
      [1640, 672, 12],
    ]) {
      sky(
        Array.from({ length: 8 }, (_, i) => {
          const far = i % 2 ? size * 0.42 : size * 1.4
          const turn = (i / 8) * Math.PI * 2
          return [x + Math.sin(turn) * far, y - Math.cos(turn) * far]
        }).flat(),
        { colors: ["#fff3c4"], light: 1.1, unlit: 0.4, lead: 4 },
      )
    }

    const castle = inside("castle")
    for (const piece of PIECES) {
      const { w, h, angle, colors, top, windows, hasDoor } = piece
      const x = 960 + (piece.x - 960) * 0.94
      const y = 780 + (piece.y - 780) * 0.9
      const { points, cut } = turnAt(x, y, angle)
      const stone = { colors, light: 0.62, unlit: 0.3, lead: 6, inner: 2.6 }
      if (top === "roof") {
        castle(
          points([-w / 2 - 14, -h + 4, 0, -h - w * 0.8, w / 2 + 14, -h + 4]),
          {
            colors: ["#d8486a", "#e05a62", "#c43c6c"],
            light: 0.86,
            unlit: 0.26,
            cut: cut(bricks(4000, 34)),
            lead: 6,
          },
        )
        castle(points(ellipse(0, -h - w * 0.8 - 8, 9, 9, 12)), {
          colors: ["#ffd564"],
          light: 1.05,
          lead: 4,
        })
      }
      if (top === "teeth") {
        for (const side of [-1, 0, 1]) {
          castle(points(box(side * (w / 2 - 13) - 14, -h - 22, 28, 28)), stone)
        }
      }
      if (top === "stair") {
        for (let step = 0; step < 4; step += 1) {
          castle(
            points(
              box(
                -w / 2 + (step * w) / 4,
                -h - 14 - step * 15,
                w / 4,
                20 + step * 15,
              ),
            ),
            { ...stone, colors: ["#ffc85a", "#f5ae32"], light: 0.8 },
          )
        }
      }
      castle(points(box(-w / 2, -h, w, h)), {
        ...stone,
        cut: cut(bricks(52, 34, x)),
      })
      castle(points(box(-w / 2 - 8, -8, w + 16, 14)), {
        colors: ["#ffd564", "#ffc23e", "#f5ae32"],
        light: 0.95,
        unlit: 0.3,
        cut: cut(strips(0, 44)),
        lead: 4.5,
      })
      const lit = { colors: ["#ffe28a", "#ffcf5a"], light: 1.25, unlit: 0.7 }
      for (const [across, up] of windows) {
        castle(points(arch(across, up + 24, 26, 46)), {
          ...lit,
          cut: cut((px) => (px < across ? 0 : 1)),
          lead: 5,
        })
      }
      if (hasDoor) {
        castle(points(arch(0, -8, 44, 66)), {
          ...lit,
          cut: cut((px) => (px < 0 ? 0 : 1)),
          lead: 5,
        })
      }
    }

    const land = inside("land")
    land(
      [
        100, 1040, 100, 800, 330, 772, 560, 806, 760, 846, 960, 838, 1180, 822,
        1390, 806, 1600, 762, 1820, 800, 1820, 1040,
      ],
      {
        colors: ["#2f7a86", "#2f8a7a", "#3a6a92"],
        light: 0.6,
        unlit: 0.26,
        cut: shards(96, 4),
        isSoft: true,
        lead: 7,
      },
    )
    land(
      [
        100, 1040, 100, 910, 340, 886, 620, 884, 960, 868, 1300, 884, 1580, 888,
        1820, 912, 1820, 1040,
      ],
      {
        colors: ["#3f9a5a", "#5aae52", "#2f8a62", "#7ab24a"],
        light: 0.62,
        unlit: 0.26,
        cut: shards(88, 11),
        isSoft: true,
        lead: 7,
      },
    )
    land(
      limb(
        [
          880, 1050, 930, 990, 1010, 946, 1000, 908, 950, 884, 990, 846, 996,
          780,
        ],
        [120, 78, 50, 34, 26, 18, 14],
      ),
      {
        colors: ["#ffd98a", "#f5c46a", "#ffe6ac"],
        light: 0.84,
        unlit: 0.26,
        cut: bricks(4000, 30),
        isSoft: true,
      },
    )
    const { x, y, width, height } = TITLE_SILL
    cutPanel(on, "land", box(x - width / 2, y - height / 2, width, height))
  },
}
