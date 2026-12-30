import { shards, strips } from "../cuts"
import { ellipse, limb } from "../shapes"
import type { Picture } from "./picture"

const COPPER = ["#d87a4a", "#e8925a", "#c4623e", "#f0a868"]

/** A kettle in the clouds, out of which a river runs. */
export const kettleRiver: Picture = {
  shape: "lancet",
  width: 760,
  height: 790,
  draw(cut, outline) {
    cut(outline, {
      colors: ["#8ac4d8", "#a8d4d4", "#c8dcc4", "#7ab0d4", "#e4dcb4"],
      light: (_, y) => 0.6 + 0.2 * Math.exp(-(((y + 560) / 200) ** 2)),
      cut: strips(1.2, 78),
      lead: 8,
    })
    // Fields, one behind another
    const fields = [
      { y: -300, lean: 46, colors: ["#5a9a8a", "#4a8a94"] },
      { y: -220, lean: -52, colors: ["#d8b04a", "#e4c468", "#c89a3e"] },
      { y: -128, lean: 40, colors: ["#6aae5a", "#4f9a62", "#8abf5a"] },
      { y: -50, lean: -24, colors: ["#a85a7a", "#8f4c80", "#bc6a78"] },
    ]
    fields.forEach(({ y, lean, colors }, i) => {
      cut([-400, 20, -400, y - lean, 0, y, 400, y + lean, 400, 20], {
        colors,
        light: 0.64,
        cut: i % 2 ? strips(0.3 * (i - 2), 62) : shards(86, i),
      })
    })
    // The river gets wider as it comes nearer.
    cut(
      limb(
        [
          222, -500, 236, -400, 190, -322, 20, -280, -120, -236, -110, -176, 60,
          -130, 130, -76, 40, 20,
        ],
        [10, 15, 21, 25, 30, 36, 44, 56, 84],
      ),
      {
        colors: ["#3a8ad4", "#58a8e0", "#2f74c4", "#7ac4e8"],
        light: 0.86,
        isSoft: true,
        cut: strips(1.45, 34),
      },
    )
    for (const [x, y, size] of [
      [-96, -214, 0.8],
      [96, -104, 1.25],
    ]) {
      const paper = { light: 1, lead: 4.4 }
      cut(
        [-34, -16, 34, -16, 20, 6, -20, 6].map(
          (value, i) => value * size + (i % 2 ? y : x),
        ),
        { ...paper, colors: ["#fff4dc"] },
      )
      cut(
        [-20, -17, 0, -48, 20, -17].map(
          (value, i) => value * size + (i % 2 ? y : x),
        ),
        {
          ...paper,
          colors: ["#f0607a", "#ff8a7a"],
          cut: (px) => (px < x ? 0 : 1),
        },
      )
    }
    const handle = [-120, -596, -150, -668, -60, -716, 40, -700, 76, -620]
    cut(limb(handle, [10, 12, 12, 12, 10]), {
      colors: ["#7a4a9a", "#8a5aac"],
      light: 0.86,
      isSoft: true,
      cut: strips(0.4, 60),
    })
    // It leans over to pour.
    const spout = [80, -548, 130, -560, 176, -604, 232, -588, 246, -548]
    cut([...spout, 214, -548, 190, -560, 150, -500, 90, -470], {
      colors: COPPER,
      light: 0.9,
      cut: strips(0.2, 44),
    })
    const left = [-196, -424, -188, -500, -140, -574, -60, -602]
    const right = [40, -590, 100, -540, 118, -470, 104, -414]
    cut([...left, ...right], {
      colors: COPPER,
      light: 0.9,
      cut: strips(1.35, 46),
    })
    cut([-128, -578, -60, -640, 14, -634, 62, -570, -40, -598], {
      colors: ["#ffd070", "#f4b850"],
      light: 1,
      cut: strips(0, 60),
    })
    cut(ellipse(-24, -654, 15), { colors: ["#ffd070"], light: 1.1 })
    for (const [x, y, size] of [
      [-214, -418, 56],
      [96, -412, 62],
      [-124, -400, 68],
      [-10, -392, 78],
    ]) {
      cut(ellipse(x, y, size * 1.25, size * 0.72), {
        colors: ["#f4ecdc", "#e4dcec", "#fff6e8"],
        light: 0.8,
        cut: (px) => (px < x ? 0 : 1),
      })
    }
  },
}
