import { bricks, fan, shards, strips } from "../cuts"
import { arch, ellipse, limb } from "../shapes"
import type { Picture } from "./picture"

const SKIN = { colors: ["#e8a04a", "#f0b45a", "#d98a44"], isSoft: true }
const HUB = { x: -40, y: -400 }

/** A snail whose shell is a house with a winding stair. Its horns are candles. */
export const stairSnail: Picture = {
  shape: "arch",
  width: 740,
  height: 770,
  draw(cut, outline) {
    cut(outline, {
      colors: ["#c8628e", "#e07f86", "#a8549a", "#f0a07a", "#8a58a8"],
      light: (_, y) => 0.5 + 0.28 * Math.exp(-(((y + 250) / 260) ** 2)),
      cut: bricks(168, 74, 4),
      lead: 8,
    })
    for (const [x, y, size] of [
      [-250, -640, 11],
      [150, -700, 13],
      [285, -560, 10],
      [-300, -500, 9],
    ]) {
      cut(ellipse(x, y, size, size, 8), {
        colors: ["#fff0b8"],
        light: 1.15,
        lead: 4,
      })
    }
    // Hills, and the road it goes on
    cut(
      [
        -400, 20, -400, -170, -240, -215, -60, -160, 120, -190, 400, -130, 400,
        20,
      ],
      {
        colors: ["#2f7f78", "#3a9a84", "#296a80"],
        light: 0.6,
        cut: shards(96, 3),
      },
    )
    cut([-400, 20, -400, -70, 0, -84, 400, -60, 400, 20], {
      colors: ["#c9b06a", "#b89a5a", "#d8c484"],
      light: 0.62,
      cut: bricks(96, 40, 2),
    })
    // The foot, the neck and the head are one.
    cut(
      [
        -330, -76, -230, -128, -60, -150, 110, -150, 180, -200, 190, -300, 214,
        -372, 270, -396, 322, -372, 330, -316, 296, -276, 268, -210, 256, -130,
        214, -82, 60, -68, -160, -66,
      ],
      { ...SKIN, light: 0.86, cut: strips(0.25, 72) },
    )
    for (const [from, to] of [
      [250, 226],
      [300, 322],
    ]) {
      cut(limb([from, -380, (from + to) / 2, -436, to, -474], [8, 7, 7]), {
        colors: ["#fff0d0"],
        light: 0.95,
        lead: 4,
      })
      cut([to - 13, -484, to, -528, to + 13, -484, to, -470], {
        colors: ["#ffd24a"],
        light: 1.35,
        lead: 4,
        isSoft: true,
      })
    }
    cut(ellipse(276, -346, 11, 13, 14), {
      colors: ["#3a2148"],
      light: 0.5,
      lead: 4,
    })
    // The shell: three turns of stairs, each with its own steps
    const turns = [
      {
        x: HUB.x,
        y: HUB.y + 26,
        size: 246,
        rays: 18,
        colors: ["#3f78c0", "#4f94cc", "#3a62ac", "#5aa8c8"],
      },
      {
        x: HUB.x + 22,
        y: HUB.y + 46,
        size: 172,
        rays: 14,
        colors: ["#6a5ac0", "#8468cc", "#5a4cae"],
      },
      {
        x: HUB.x + 6,
        y: HUB.y + 62,
        size: 104,
        rays: 10,
        colors: ["#4fa0b8", "#68bcc0", "#4488b0"],
      },
    ]
    for (const { x, y, size, rays, colors } of turns) {
      cut(ellipse(x, y, size, size * 0.96, 44), {
        colors,
        light: 0.74,
        cut: fan(x, y, rays),
      })
    }
    cut(ellipse(HUB.x + 14, HUB.y + 70, 44), {
      colors: ["#ffe29a"],
      light: 1.2,
      cut: fan(HUB.x + 14, HUB.y + 70, 5),
    })
    // Somebody is at home.
    for (const [turn, far] of [
      [-2.7, 209],
      [-2.05, 212],
      [-1.4, 212],
      [-0.75, 208],
      [-0.1, 206],
    ]) {
      const x = HUB.x + 10 + Math.cos(turn) * far
      const y = HUB.y + 36 + Math.sin(turn) * far
      cut(arch(x, y + 24, 30, 48), {
        colors: ["#ffd870", "#ffc24a"],
        light: 1.15,
        cut: (px) => (px < x ? 0 : 1),
        inner: 2.4,
        lead: 4.4,
      })
    }
    // A chimney with its smoke
    cut([-196, -640, -150, -668, -128, -600, -170, -580], {
      colors: ["#c85a4a", "#b84a52"],
      light: 0.8,
      cut: strips(1.2, 28),
      lead: 5,
    })
    for (const [x, y, size] of [
      [-168, -690, 18],
      [-140, -722, 14],
    ]) {
      cut(ellipse(x, y, size * 1.4, size), {
        colors: ["#f0d8dc"],
        light: 0.8,
        lead: 4,
      })
    }
  },
}
