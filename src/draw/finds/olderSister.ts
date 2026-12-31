import { strips } from "@/src/draw/glass/cuts"
import { limb } from "@/src/draw/glass/shapes"
import { mirrored } from "../bag/mirrored"
import { DARK, type FindLook, pane } from "./look"

const LOOP = [0, -58, -18, -84, -56, -88, -62, -58, -46, -36, -14, -42]
const TAIL = [-4, -48, -26, -26, -48, -20, -34, -4, -10, -22, 2, -42]
const BOW = ["#2bb5a6", "#4fd0c0"]
const lid = (x: number) =>
  pane(limb([x - 11, 4, x, 12, x + 11, 4], [3, 4.5, 3]), "#ffd45a", {
    light: 1.6,
    outer: 0,
  })

/** She sleeps standing, with her bow on. */
export const olderSister: FindLook = {
  colors: ["#ffb87a", "#ffe8c8", "#2bb5a6"],
  emblem: [
    pane(TAIL, BOW),
    pane(mirrored(TAIL), BOW),
    pane(
      [
        -60, 62, -50, 20, -44, -22, -26, -46, 0, -52, 26, -46, 44, -22, 50, 20,
        60, 62,
      ],
      ["#d08a58", "#e09c66", "#bc7448"],
      { cut: strips(0, 40), light: 1.15 },
    ),
    pane([-40, -12, 0, -18, 40, -12, 44, 22, 0, 28, -44, 22], DARK, {
      light: 0.6,
      outer: 5,
    }),
    lid(-20),
    lid(20),
    pane(
      [-82, 84, -66, 58, 0, 66, 66, 58, 82, 84, 0, 90],
      ["#a86448", "#bc7654"],
      { cut: strips(0, 34) },
    ),
    pane(LOOP, BOW, { cut: strips(0.4, 24) }),
    pane(mirrored(LOOP), BOW, { cut: strips(-0.4, 24) }),
    pane([-13, -64, 13, -64, 13, -38, -13, -38], "#8af0dc", { light: 1.25 }),
  ],
}
