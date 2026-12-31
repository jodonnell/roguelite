import { bricks, fan, shards } from "@/src/draw/glass/cuts"
import { arch, box, ellipse, limb } from "@/src/draw/glass/shapes"
import type { Plate } from "./plate"
import { cutFrame, cutWall, PANEL_GLASS, within } from "./wall"

/** The face of the castle, by the middle between its eyes. */
export const FACE = { x: 960, y: 470 }
export const ENDING_WORDS = { x: 960, top: 806 }
const MOON = { x: 1420, y: 250 }

const PLUM = ["#6a56ae", "#7a64bc", "#5e4ca2"]
const QUILT = [
  "#3f9a7a",
  "#c4588e",
  "#4a86cc",
  "#e0963a",
  "#7a56b8",
  "#5aae52",
  "#d8486a",
]

/** Patches of a quilt that lies over hills. */
const patches = (x: number, y: number) => {
  const swell = Math.sin(x / 190) * 26
  return (
    Math.floor((x + (y - 600) * 0.12) / 96) * 5 +
    Math.floor((y + swell) / 62) * 3
  )
}

/** The castle in its bed: the hills are the quilt. */
export const endingPlate: Plate = {
  sun: { x: 960, y: -900 },
  draw(on) {
    cutWall(on)
    const outline = arch(960, 1040, 1700, 980)
    cutFrame(on, "frame", arch(960, 1068, 1760, 1040))
    const inside = within(on, outline)
    const night = inside("night")
    night(outline, {
      colors: ["#22307e", "#2a2c78", "#1f3f86", "#33307e"],
      light: 0.56,
      unlit: 0.3,
      cut: fan(FACE.x, FACE.y, 15, [1, 420, 640, 820]),
    })
    // In the morning the same sky is full of this.
    inside("morning")(ellipse(FACE.x, FACE.y, 700, 560, 64), {
      colors: ["#e88a8a", "#c46a9e", "#f0a078", "#a45aa8", "#f0b86a"],
      light: 0.95,
      unlit: 0.24,
      cut: fan(FACE.x, FACE.y, 26, [330, 520]),
      shines: true,
    })
    inside("moon")(ellipse(MOON.x, MOON.y, 128, 128, 36), {
      colors: ["#4a5ab0", "#5468bc"],
      light: 0.7,
      unlit: 0.3,
      cut: fan(MOON.x, MOON.y, 12),
      shines: true,
    })
    inside("moon")(ellipse(MOON.x, MOON.y, 72, 72, 30), {
      colors: ["#fff2c0", "#ffe9a8"],
      light: 1.1,
      unlit: 0.4,
      cut: shards(52, 6),
      shines: true,
    })
    // The pillow
    inside("bed")(
      limb(
        [560, 560, 760, 520, 960, 530, 1160, 520, 1360, 560],
        [66, 104, 110, 104, 66],
      ),
      {
        colors: ["#e8e4ff", "#ffffff", "#d8d4f8"],
        light: 0.74,
        unlit: 0.4,
        cut: shards(120, 3),
        isSoft: true,
        lead: 8,
      },
    )
    const castle = inside("castle")
    const stone = {
      colors: PLUM,
      light: 0.72,
      unlit: 0.34,
      lead: 7,
      inner: 2.6,
    }
    // Its ears are towers.
    for (const side of [-1, 1]) {
      const x = FACE.x + side * 214
      castle(box(x - 48, 330, 96, 330), { ...stone, cut: bricks(48, 36, side) })
      for (const tooth of [-34, 0, 34]) {
        castle(box(x + tooth - 13, 306, 26, 30), stone)
      }
      castle(arch(x, 430, 30, 54), {
        colors: ["#ffe28a", "#ffcf5a"],
        light: 1.1,
        unlit: 0.4,
        lead: 5,
      })
    }
    castle(box(FACE.x - 186, 340, 372, 330), {
      ...stone,
      cut: bricks(62, 41, 7),
    })
    // A roof for a nightcap, whose end hangs down
    const cap = inside("cap")
    cap(
      [
        FACE.x - 206,
        366,
        FACE.x - 120,
        236,
        FACE.x + 10,
        158,
        FACE.x + 150,
        150,
        FACE.x + 262,
        214,
        FACE.x + 304,
        312,
        FACE.x + 254,
        306,
        FACE.x + 214,
        310,
        FACE.x + 206,
        366,
      ],
      {
        colors: ["#4a86cc", "#e8f0ff", "#5a98dc"],
        light: 0.86,
        unlit: 0.36,
        cut: (x, y) => Math.floor((x * 0.5 + y) / 40),
        isSoft: true,
        lead: 8,
      },
    )
    cap(ellipse(FACE.x + 280, 326, 32, 32, 20), {
      colors: ["#ffffff", "#e8f0ff"],
      light: 1,
      unlit: 0.4,
      cut: fan(FACE.x + 280, 326, 6),
      lead: 6,
    })
    cap(box(FACE.x - 220, 344, 440, 40), {
      colors: ["#ffffff", "#e8f0ff"],
      light: 0.95,
      unlit: 0.4,
      cut: bricks(74, 80),
      isSoft: true,
      lead: 7,
    })
    inside("quilt")(
      [
        90, 1060, 90, 690, 300, 640, 520, 664, 720, 604, 960, 590, 1200, 604,
        1400, 664, 1620, 640, 1830, 690, 1830, 1060,
      ],
      {
        colors: QUILT,
        light: 0.72,
        unlit: 0.3,
        cut: patches,
        isSoft: true,
        lead: 8,
      },
    )
    inside("bed")(
      limb(
        [
          90, 694, 300, 644, 520, 668, 720, 608, 960, 594, 1200, 608, 1400, 668,
          1620, 644, 1830, 694,
        ],
        [20, 20, 20, 20, 20, 20, 20, 20, 20],
      ),
      {
        colors: ["#ffffff", "#e8e4ff"],
        light: 0.84,
        unlit: 0.4,
        cut: (x) => Math.floor(x / 104),
        isSoft: true,
        lead: 7,
      },
    )
    inside("panel")(box(90, ENDING_WORDS.top, 1740, 260), PANEL_GLASS)
    inside("frame")(box(90, ENDING_WORDS.top - 8, 1740, 16), {
      colors: ["#ffd564", "#ffc23e", "#ffe08a", "#f5ae32"],
      light: 1,
      unlit: 0.5,
      cut: (x) => Math.floor(x / 71),
      lead: 5,
    })
  },
}
