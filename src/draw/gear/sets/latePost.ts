import { strips } from "@/src/draw/glass/cuts"
import { pane } from "@/src/draw/finds/look"
import { box, ellipse, limb } from "@/src/draw/glass/shapes"
import { fistIn, type SetLook } from "../look"

const SKY = ["#6fc0ff", "#93d2ff", "#4f9ff0"]
const PAPER = ["#fff6e0", "#ffe9bd", "#fffdf4"]
const SEAL = "#3f7cf0"

/** A wing with three feathers. Its root is at x, y, and `way` is where it points. */
const wing = (x: number, y: number, way: 1 | -1, size = 1) =>
  pane(
    [
      0, 10, 8, -26, 34, -52, 74, -58, 62, -40, 70, -30, 52, -18, 56, -6, 30, 6,
    ].map((one, i) => (i % 2 ? y + one * size : x + one * way * size)),
    ["#ffffff", "#cfeaff", "#93d2ff"],
    { cut: strips(way > 0 ? 1.2 : 1.94, 22 * size), light: 1.35, outer: 6 },
  )

export const latePost: SetLook<
  "envelopeHat" | "stampGlove" | "puddleSkippers" | "unpostedLetter"
> = {
  // A feather.
  badge: [
    pane([-46, 78, -40, 10, -10, -46, 52, -82, 58, -20, 26, 34, -22, 58], SKY, {
      cut: (x, y) => (x + y * 0.7 < 0 ? 0 : y < -10 ? 1 : 2),
      outer: 10,
    }),
    pane(limb([-52, 88, -14, 16, 44, -66], [6, 5, 3]), "#ffffff", {
      light: 1.5,
      outer: 4,
    }),
  ],
  pieces: {
    envelopeHat: (metal) => [
      // Folded from a letter, with its corner up.
      pane([-84, 40, 0, -76, 84, 40], PAPER, {
        isSharp: true,
        light: 1.3,
        cut: (x, y) => (y > 8 ? 2 : x < 0 ? 0 : 1),
      }),
      pane([-88, 30, 88, 30, 72, 60, -72, 60], SKY, {
        isSharp: true,
        cut: strips(0, 44),
        light: 1.2,
      }),
      pane(ellipse(0, 24, 19, 18), metal, {
        light: 1.35,
        cut: (x) => (x < 0 ? 0 : 1),
      }),
      wing(56, 26, 1, 0.55),
    ],
    stampGlove: (metal) => [
      pane([-82, 20, -58, -22, -22, -2, -44, 42], SKY, {
        isSharp: true,
        cut: strips(0.5, 24),
        light: 1.2,
      }),
      ...fistIn(["#93d2ff", "#b8e2ff", "#6fc0ff"]),
      // The stamp in its hand
      pane(box(8, -84, 26, 44), metal, { isSharp: true, light: 1.3 }),
      pane(box(20, 20, 60, 24), metal, {
        isSharp: true,
        light: 1.3,
        cut: strips(0, 30),
      }),
      pane(box(28, 46, 44, 12), SEAL, { isSharp: true, light: 1.4, outer: 6 }),
    ],
    puddleSkippers: (metal) => [
      wing(-28, -10, -1, 0.8),
      pane(
        [-34, -70, 16, -70, 18, -8, 52, 6, 80, 32, 78, 54, -40, 54, -44, 10],
        SKY,
        { cut: (x, y) => (y < -30 ? 0 : x < 16 ? 1 : 2), light: 1.25 },
      ),
      pane([-44, 48, 84, 48, 80, 70, -42, 70], metal, {
        isSharp: true,
        cut: strips(0, 42),
        light: 1.25,
      }),
      pane([-42, -78, 24, -78, 22, -56, -40, -56], metal, {
        isSharp: true,
        light: 1.3,
        cut: strips(0, 34),
      }),
    ],
    unpostedLetter: (metal) => [
      pane(box(-74, -48, 148, 100), PAPER, {
        isSharp: true,
        light: 1.35,
        cut: (x, y) =>
          y < 16 - Math.abs(x) * 0.85 ? 0 : y > 52 - Math.abs(x) * 0.6 ? 1 : 2,
      }),
      pane(ellipse(0, 12, 22, 21), metal, {
        light: 1.35,
        cut: (x, y) => (x + y < 12 ? 0 : 1),
      }),
      pane(ellipse(0, 12, 8, 8), SEAL, { light: 1.6, outer: 3 }),
      pane(box(44, -40, 22, 26), SKY, { isSharp: true, light: 1.3, outer: 5 }),
    ],
  },
}
