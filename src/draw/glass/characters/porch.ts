import { bricks, fan, shards, strips } from "../cuts"
import { arch, box, ellipse, limb } from "../shapes"
import type { Character } from "./character"

const TIMBER = ["#6a4a6e", "#5c4268", "#785478"]
const FRAME = ["#8a5f7a", "#7c5674"]
const GLOW = ["#ffd98a", "#ffc870", "#ffe6b0", "#f7b860"]
const LEAF = ["#3f8a6a", "#2f7a64", "#57a070"]
/** The boots of the family, from the largest to the smallest, as wide as they are. */
const BOOTS = [
  { wide: 46, colors: ["#d98a4a", "#c87a40"] },
  { wide: 42, colors: ["#5a9a94", "#4a8a88"] },
  { wide: 38, colors: ["#8a6ac0", "#7a5cb0"] },
  { wide: 34, colors: ["#4a80c0", "#4272ae"] },
  { wide: 30, colors: ["#b8b0d0", "#a8a0c4"] },
]

/** The house at dusk, with a light on behind the door. */
export const porch: Character = {
  hues: {
    wall: ["#3a3a78", "#443f80", "#35427a", "#4a4484"],
    column: ["#6a5a98", "#5f5a9c", "#74609c"],
    niche: ["#4a5aa0", "#5560a4"],
    deep: ["#2a2a60", "#302c66"],
  },
  stone: ["#3f2c5c", "#4a3264", "#382a58", "#503868"],
  window: null,
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  shine: { x: 960, y: 520 },
  sun: { x: 300, y: -520 },
  back(cut) {
    // Boards, each over the one below
    cut(box(60, 60, 1800, 900), {
      colors: ["#36407c", "#3d4684", "#323a74", "#424a8a"],
      light: 0.42,
      unlit: 0.6,
      cut: bricks(420, 46, 3),
      inner: 2.2,
    })
    // The round window of the attic
    cut(ellipse(960, 156, 84, 84, 36), {
      colors: FRAME,
      light: 0.6,
      cut: fan(960, 156, 16),
    })
    cut(ellipse(960, 156, 66, 66, 32), {
      colors: GLOW,
      light: 0.9,
      unlit: 0.4,
      cut: fan(960, 156, 6, [22]),
      shines: true,
    })
    // The door, far too small for the dog
    cut(arch(1000, 960, 420, 640), {
      colors: FRAME,
      light: 0.62,
      cut: fan(1000, 530, 30),
      lead: 7,
    })
    cut(arch(1000, 960, 356, 604), {
      colors: GLOW,
      light: 0.86,
      unlit: 0.4,
      cut: fan(1000, 534, 14, [60, 116]),
      shines: true,
      lead: 6,
    })
    cut(box(822, 536, 356, 424), {
      colors: ["#4f8f8a", "#458480", "#5a9c94"],
      light: 0.6,
      cut: strips(0, 60),
      lead: 6,
    })
    for (const [x, y, w, h] of [
      [852, 570, 130, 150],
      [1018, 570, 130, 150],
      [852, 750, 130, 190],
      [1018, 750, 130, 190],
    ]) {
      cut(box(x, y, w, h), {
        colors: ["#3a7478", "#326a70"],
        light: 0.5,
        lead: 5,
      })
    }
    cut(ellipse(1000, 745, 15), { colors: ["#ffcf4a"], light: 0.9 })
    // One window to each side of it, with curtains
    for (const x of [430, 1530]) {
      cut(box(x - 128, 480, 256, 230), {
        colors: FRAME,
        light: 0.6,
        cut: strips(0, 64),
      })
      cut(box(x - 108, 498, 216, 196), {
        colors: GLOW,
        light: 0.8,
        unlit: 0.38,
        cut: (px, py) =>
          (px < x - 36 ? 0 : px < x + 36 ? 1 : 2) + (py < 590 ? 0 : 3),
        shines: true,
      })
      for (const side of [-1, 1]) {
        cut(
          [
            x + side * 108,
            498,
            x + side * 6,
            498,
            x + side * 60,
            600,
            x + side * 88,
            694,
            x + side * 108,
            694,
          ],
          {
            colors: ["#c07a9c", "#b06c94"],
            light: 0.6,
            cut: strips(0, 24),
          },
        )
      }
      cut(box(x - 140, 706, 280, 40), {
        colors: TIMBER,
        light: 0.6,
        cut: strips(0, 56),
      })
      for (let i = 0; i < 7; i += 1) {
        const at = x - 120 + i * 40
        cut(ellipse(at, 700 - (i % 2) * 12, 24, 20, 12), {
          colors: LEAF,
          light: 0.55,
        })
        cut(ellipse(at + 4, 686 - (i % 2) * 14, 10, 10, 8), {
          colors: ["#f0e0f8", "#c8b0f0", "#ffd890"],
          light: 0.8,
          lead: 3,
        })
      }
    }
    // The beams are held: the low one by a post, the high one by struts.
    const beam = { colors: TIMBER, light: 0.62, unlit: 0.7 }
    cut(box(60, 440, 600, 22), { ...beam, cut: strips(0, 120) })
    cut(box(560, 462, 34, 498), { ...beam, cut: strips(Math.PI / 2, 120) })
    cut([548, 462, 606, 462, 594, 494, 560, 494], beam)
    cut(box(60, 260, 1080, 24), { ...beam, cut: strips(0, 130) })
    for (const [from, to] of [
      [700, 560],
      [1000, 1130],
    ]) {
      cut(limb([from, 62, to, 260], [11, 11]), {
        ...beam,
        cut: strips(1.1, 80),
      })
    }
    // A shelf for the boots of the family, one pair for each of them
    cut(box(1320, 380, 360, 22), { ...beam, cut: strips(0, 72) })
    for (const x of [1360, 1640]) {
      cut([x - 14, 402, x + 14, 402, x + 5, 450, x - 5, 450], beam)
    }
    // It hangs from the roof, and the doorbell on a post.
    for (const x of [1340, 1660]) {
      cut(box(x - 6, x < 1500 ? 122 : 182, 12, x < 1500 ? 244 : 184), {
        ...beam,
        cut: strips(Math.PI / 2, 70),
      })
    }
    cut(box(1692, 700, 24, 260), { ...beam, cut: strips(Math.PI / 2, 90) })
    let x = 92
    for (const { wide, colors } of BOOTS) {
      for (const back of [12, 0]) {
        cut(
          [
            x + back,
            420,
            x + back,
            420 - wide * 1.5,
            x + back + wide * 0.52,
            420 - wide * 1.5,
            x + back + wide * 0.56,
            420 - wide * 0.6,
            x + back + wide,
            420 - wide * 0.4,
            x + back + wide,
            420,
          ],
          {
            colors,
            light: back ? 0.5 : 0.72,
            cut: (_, py) => (py < 420 - wide * 1.2 ? 0 : 1),
            lead: 4,
          },
        )
      }
      x += wide + 48
    }
  },
  front(cut) {
    // Ivy that found the way up the corner
    for (let i = 0; i < 15; i += 1) {
      const y = 900 - i * 34
      cut(ellipse(1836 + Math.sin(i * 1.7) * 16, y, 25, 17, 9), {
        colors: LEAF,
        light: 0.6,
        cut: shards(30, i),
        lead: 4,
      })
    }
  },
}
