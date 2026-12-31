import { fan, shards, strips } from "@/src/draw/glass/cuts"
import { box, ellipse, limb } from "@/src/draw/glass/shapes"
import { STAGE_WIDTH } from "@/src/draw/size"
import type { Plate } from "./plate"
import { cutFrame, cutWall, PANEL_GLASS, within } from "./wall"

const MIDDLE = STAGE_WIDTH / 2
/** What was brought lies on this shelf. */
export const SHELF_Y = 420
/** The middle of what is in the pot. */
export const POT = { x: MIDDLE, y: 872 }

/** A wide window with a low, round top. */
const lowArch = (half: number, top: number, bottom: number) => {
  const spring = 330
  const round = Array.from({ length: 33 }, (_, i) => {
    const way = Math.PI + (i / 32) * Math.PI
    return [
      MIDDLE + Math.cos(way) * half,
      spring + Math.sin(way) * (spring - top),
    ]
  }).flat()
  return [MIDDLE - half, bottom, ...round, MIDDLE + half, bottom]
}

/** A window over the hearth, and the pot in which the rest is melted. */
export const keepPlate: Plate = {
  sun: { x: MIDDLE, y: -700 },
  draw(on) {
    cutWall(on)
    const outline = lowArch(840, 122, 760)
    cutFrame(on, "frame", lowArch(868, 94, 786))
    const inside = within(on, outline)
    inside("sky")(outline, {
      colors: ["#2c3a92", "#3a3e9e", "#4a3a94", "#27488e"],
      light: 0.62,
      unlit: 0.4,
      cut: fan(MIDDLE, 900, 15, [1, 330, 520, 700]),
      lead: 5,
    })
    inside("table")(box(MIDDLE - 840, SHELF_Y, 1680, 360), PANEL_GLASS)
    inside("frame")(box(MIDDLE - 840, SHELF_Y, 1680, 18), {
      colors: ["#ffd564", "#ffc23e", "#ffe08a", "#f5ae32"],
      light: 1,
      unlit: 0.5,
      cut: strips(0, 74),
      lead: 5,
      inner: 3,
    })
    // The hearth, with what glows under the pot
    const embers = on("embers")
    embers(
      [
        MIDDLE - 330,
        1080,
        MIDDLE - 230,
        1004,
        MIDDLE - 90,
        1026,
        MIDDLE,
        996,
        MIDDLE + 90,
        1026,
        MIDDLE + 230,
        1004,
        MIDDLE + 330,
        1080,
      ],
      {
        colors: ["#ff9a2e", "#ffc04a", "#e8762a", "#ffdf80"],
        light: 1.1,
        unlit: 0.4,
        cut: shards(46, 5),
        lead: 5,
      },
    )
    const pot = on("pot")
    const iron = { colors: ["#3f4474", "#50568c", "#363a68"], light: 0.7 }
    for (const side of [-1, 1]) {
      pot(
        limb(
          [
            MIDDLE + side * 206,
            872,
            MIDDLE + side * 250,
            852,
            MIDDLE + side * 246,
            902,
            MIDDLE + side * 200,
            914,
          ],
          [9],
        ),
        { ...iron, unlit: 0.5, lead: 6 },
      )
    }
    pot(
      [
        MIDDLE - 214,
        866,
        MIDDLE + 214,
        866,
        MIDDLE + 196,
        948,
        MIDDLE + 130,
        1006,
        MIDDLE,
        1024,
        MIDDLE - 130,
        1006,
        MIDDLE - 196,
        948,
      ],
      { ...iron, unlit: 0.5, cut: strips(0, 74), isSoft: true, lead: 8 },
    )
    on("melt")(ellipse(POT.x, POT.y, 206, 38, 40), {
      colors: ["#8fe6ff", "#ffe08a", "#d0a2ff", "#ffb0dc", "#b8f5a8"],
      light: 1.15,
      unlit: 0.45,
      cut: fan(POT.x - 40, POT.y, 11, [70]),
      lead: 7,
    })
  },
}
