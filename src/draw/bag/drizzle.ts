import { EYE_LIGHT } from "@/src/draw/glass/gaze"
import { fan, strips } from "../glass/cuts"
import type { Glass } from "../glass/paintPart"
import { box, ellipse, limb } from "../glass/shapes"
import { DARK, pane } from "../finds/look"

/*
 * Auntie Drizzle, who sells finds from the ribs of her umbrella. All stand on 0, 0,
 * and she looks to the right.
 */

/** Where the hem of the open umbrella is, and how far it reaches to each side. */
export const HEM = { y: -142, wide: 128 }

/** The umbrella over all of her, but for her boots. */
export const shutUmbrella: Glass = [
  pane(limb([-15, -14, -17, -3, -4, -2], [11, 9, 6]), "#ffd23e", { outer: 4 }),
  pane(limb([12, -14, 12, -3, 26, -2], [11, 9, 6]), "#ffd23e", { outer: 4 }),
  pane(
    [
      0, -198, 14, -176, 30, -120, 41, -56, 44, -22, 28, -10, 14, -20, 0, -9,
      -14, -20, -28, -10, -44, -22, -40, -56, -26, -120, -9, -176,
    ],
    ["#2fa4b4", "#ffcf5a", "#3fbcc4", "#ff9ecb"],
    {
      cut: (x, y) => Math.floor((x / (y + 230) + 1) * 13),
      light: 1.15,
      inner: 2.4,
    },
  ),
  pane(
    [-32, -92, 0, -82, 32, -92, 35, -76, 0, -66, -35, -76],
    ["#8a6ae0", "#a084f0"],
    { cut: strips(0, 20), light: 1.05, outer: 5, inner: 2.4 },
  ),
  pane(limb([0, -190, 0, -210], [4, 3]), "#ffd45a", { outer: 3.4 }),
]

export const openUmbrella: Glass = [
  pane(
    [
      -128, -142, -112, -178, -76, -204, -34, -218, 0, -222, 34, -218, 76, -204,
      112, -178, 128, -142, 108, -150, 88, -140, 66, -150, 44, -139, 22, -150,
      0, -139, -22, -150, -44, -139, -66, -150, -88, -140, -108, -150,
    ],
    ["#2fa4b4", "#ffcf5a", "#3fbcc4", "#ff9ecb"],
    {
      cut: (x, y) => Math.floor((x / (y + 262) + 1.1) * 4.6),
      light: 1.15,
      outer: 6,
      inner: 3.4,
    },
  ),
  pane(limb([0, -218, 0, -240], [4, 3]), "#ffd45a", { outer: 3.4 }),
]

export const pole: Glass = [
  pane(box(-4, -148, 8, 122), "#d8904a", { outer: 3, light: 1 }),
  pane(limb([0, -30, 0, -14, 9, -9, 16, -17], [4, 4, 4, 4]), "#ffd45a", {
    outer: 3.4,
  }),
]

export const auntie: Glass = [
  pane(limb([-12, -20, -12, -5, 2, -4], [10, 10, 6]), "#ffd23e", { outer: 4 }),
  pane(limb([12, -20, 12, -5, 27, -4], [10, 10, 6]), "#ffd23e", { outer: 4 }),
  // A coat for all weathers, of which she only knows one.
  pane(
    [-18, -74, -32, -44, -40, -14, -14, -18, 6, -12, 36, -16, 30, -46, 18, -74],
    ["#7a68dc", "#8f7cf0", "#6a58cc"],
    { cut: fan(0, -96, 9), light: 1.1, outer: 5, inner: 2.6 },
  ),
  pane(ellipse(4, -52, 4, 4), "#ffd45a", { outer: 2.4, light: 1.4 }),
  pane(ellipse(6, -34, 4, 4), "#ffd45a", { outer: 2.4, light: 1.4 }),
  pane(ellipse(3, -86, 23, 20), ["#ffd8b0", "#ffcc9c"], {
    cut: strips(0.4, 26),
    light: 1.25,
    outer: 4.5,
    inner: 2,
  }),
  // A knot of white hair, and a hat that the rain runs off
  pane(ellipse(-20, -84, 9, 11), "#f4f8ff", { light: 1.35, outer: 3.4 }),
  pane(
    [
      -38, -90, -20, -100, -16, -118, 6, -124, 24, -114, 26, -100, 38, -96, 24,
      -93, 0, -98, -20, -92,
    ],
    ["#ffc23e", "#ffd45a", "#f5ae32"],
    { cut: strips(1.2, 18), light: 1.2, outer: 4.5, inner: 2.2 },
  ),
  pane(ellipse(7, -86, 7.5, 7.5), EYE_LIGHT, { light: 1.5, outer: 3 }),
  pane(ellipse(22, -86, 6, 7.5), EYE_LIGHT, { light: 1.5, outer: 3 }),
  pane(ellipse(9, -85, 2.4, 3), DARK, { light: 0.4, outer: 0 }),
  pane(ellipse(23, -85, 2.2, 3), DARK, { light: 0.4, outer: 0 }),
  pane(ellipse(20, -76, 6, 5), "#ffb08a", { light: 1.25, outer: 2.6 }),
]

/** Her arm, over the pole that she holds. */
export const arm: Glass = [
  pane(limb([-2, -62, 18, -46, 30, -56], [9, 9, 7]), "#8f7cf0", {
    light: 1.15,
    outer: 4,
  }),
  pane(ellipse(33, -58, 7, 7), "#ffd8b0", { light: 1.3, outer: 3 }),
]

/** Something that is wrapped up, as long as nobody has looked at it. */
export const parcel: Glass = [
  pane(box(-15, 0, 30, 28), ["#d8a468", "#e8b87c"], {
    isSharp: true,
    cut: (x, y) => (x < 0 ? 0 : 1) + (y < 13 ? 0 : 3),
    outer: 4,
    inner: 3,
  }),
]
