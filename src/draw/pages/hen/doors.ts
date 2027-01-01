import { fan } from "@/src/draw/glass/cuts"
import type { Glass, Shape } from "@/src/draw/glass/paintPart"
import { arch, box, ellipse, limb, type Points } from "@/src/draw/glass/shapes"
import { DOOR_PLACES, type HenDoor } from "@/src/session/doors"

/*
 * The two small doors over the way into the castle. They are no part of the page itself, as
 * each is only there from the day on which it opens.
 */

/** How large the doors are, with their frames. */
const HIGH = 158
const WIDE = 130
const GILT = ["#8a6a2e", "#a07a34", "#6f5a3a"]
/** So many pieces of it go around a door. */
const AROUND = 8

/** Around 0, 0, which is at its place. */
const outline = arch(0, HIGH / 2, WIDE, HIGH)

export const henDoorOutline = (door: HenDoor): Points => {
  const { x, y } = DOOR_PLACES[door]
  return outline.map((value, i) => value + (i % 2 ? y : x))
}

const doorway = (colors: readonly string[]): Shape[] => [
  {
    points: outline,
    colors: GILT,
    isSharp: true,
    light: 0.95,
    outer: 7,
    inner: 3,
    cut: (x, y) => Math.floor((Math.atan2(y, x) / (Math.PI * 2) + 1) * AROUND),
  },
  {
    points: arch(0, HIGH / 2 - 12, WIDE - 26, HIGH - 26),
    colors,
    isSharp: true,
    light: 0.8,
    outer: 5,
    cut: fan(0, 40, 12),
  },
]

/** A coat on its hanger. */
const coat: Shape[] = [
  {
    points: limb([0, -30, 9, -40, 0, -48, -8, -41], [3, 3]),
    colors: ["#ffd564"],
    isSharp: true,
    light: 1,
    outer: 4,
  },
  {
    points: [
      0, -30, 20, -22, 38, 4, 28, 16, 19, 8, 24, 52, -24, 52, -19, 8, -28, 16,
      -38, 4, -20, -22,
    ],
    colors: ["#ffc25a", "#f5a53a"],
    light: 1.05,
    outer: 6,
    cut: (x) => (x < 0 ? 0 : 1),
  },
  ...[-2, 16, 34].map((button) => ({
    points: ellipse(8, button, 4, 4, 10),
    colors: ["#8a3f5c"],
    isSharp: true,
    light: 0.9,
    outer: 2,
  })),
]

/** A candle that burns. */
const candle: Shape[] = [
  {
    points: [0, -48, 14, -24, 10, -8, 0, -3, -10, -8, -14, -24],
    colors: ["#ffb52e", "#ffe27a"],
    light: 1.2,
    outer: 5,
    cut: (_, y) => (y < -20 ? 0 : 1),
  },
  {
    points: [-14, 4, -6, 0, 14, 4, 15, 46, -15, 46],
    colors: ["#fff2d8", "#f0dcb8"],
    isSharp: true,
    light: 1,
    outer: 6,
    cut: (x) => (x < 3 ? 0 : 1),
  },
  {
    points: box(-28, 44, 56, 11),
    colors: ["#e8953a"],
    isSharp: true,
    light: 0.95,
    outer: 5,
  },
]

export const doorGlass: Readonly<Record<HenDoor, Glass>> = {
  wardrobe: [...doorway(["#8a4aa8", "#9c58b4", "#7a3f9c"]), ...coat],
  gate: [...doorway(["#2a6f9a", "#2f80a4", "#276090"]), ...candle],
}
