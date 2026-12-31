import { strips } from "@/src/draw/glass/cuts"
import { EYE_LIGHT, lampEye } from "@/src/draw/glass/gaze"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { DARK, type FindLook, pane } from "./look"

const HUB = { x: 0, y: -16 }

/** Points of one sail, turned round the hub. */
const turned = (points: readonly number[], turn: number): number[] =>
  points.map((_, i) => {
    const [x, y] = [points[i - (i % 2)], points[i - (i % 2) + 1]]
    return i % 2
      ? HUB.y + x * Math.sin(turn) + y * Math.cos(turn)
      : HUB.x + x * Math.cos(turn) - y * Math.sin(turn)
  })

/** Off they go, on clogs of their own. */
export const runawaySails: FindLook = {
  colors: ["#cfe8e4", "#ffc83e", "#a8683a"],
  emblem: [
    pane(limb([-4, 10, -22, 42, -48, 56], [8, 7, 7]), "#c08048"),
    pane(limb([6, 10, 26, 42, 18, 70], [8, 7, 7]), "#c08048"),
    pane([-44, 46, -36, 62, -56, 74, -74, 66, -78, 48, -66, 50], "#ffc83e"),
    pane([8, 66, 28, 64, 52, 70, 56, 84, 8, 84], "#ffc83e"),
    ...[0.42, 1.99, 3.56, 5.13].flatMap((turn) => [
      pane(
        turned([22, 2, 76, 2, 80, 30, 26, 32], turn),
        ["#dfe9ea", "#bfe0dc", "#f4e6c4"],
        { isSharp: true, cut: strips(turn, 19) },
      ),
      pane(turned([0, -5, 82, -4, 82, 5, 0, 6], turn), "#a8683a", {
        isSharp: true,
        outer: 5,
      }),
    ]),
    pane(ellipse(HUB.x, HUB.y, 25, 25), ["#ffc83e"], { light: 1.25 }),
    ...[-8, 10].flatMap((x, i) =>
      lampEye(
        {
          x: HUB.x + x,
          y: HUB.y - 1,
          size: 8,
          color: EYE_LIGHT,
          high: "#fff8c0",
          dark: DARK,
          inward: i ? -1 : 1,
        },
        "wide",
      ),
    ),
  ],
}
