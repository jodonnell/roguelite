import type { Glass, Shape } from "../../glass/paintPart"

type Eye = Readonly<{
  x: number
  y?: number
  size: number
  color: string
  high: string
}>

/** An eye that is shut from below, as it is in somebody who grins. */
export const gladEye = ({ x, y = 0, size, color, high }: Eye): Shape => ({
  points: [
    -1.3, 0.55, -0.85, -0.45, 0, -0.95, 0.85, -0.45, 1.3, 0.55, 0.75, 0.25, 0,
    -0.1, -0.75, 0.25,
  ].map((value, i) => (i % 2 ? y : x) + value * size),
  colors: [color],
  light: 1.8,
  outer: Math.max(1.6, size * 0.24),
  painted: { deep: color, high, relief: 0.5 },
})

/** Her mouth, in place of the small one that is painted under it. */
export const grin: Glass = [
  {
    points: [-9, 15, 3, 19, 16, 13, 12, 22, 3, 26, -5, 22],
    colors: ["#4a1036"],
    light: 0.8,
    outer: 2.4,
    painted: { deep: "#2a0a24" },
  },
  {
    points: [-6, 17.5, 3, 20, 13, 16, 11, 19.5, 3, 22, -4, 20],
    colors: ["#fff0d0"],
    light: 1.3,
    outer: 0,
    painted: {},
  },
]
export const gasp: Glass = [
  {
    points: [0, 17, 4, 15, 8, 17, 9, 21, 4, 25, 0, 22],
    colors: ["#4a1036"],
    light: 0.7,
    outer: 2.2,
    painted: { deep: "#2a0a24" },
  },
]
