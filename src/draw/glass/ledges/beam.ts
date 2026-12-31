import { strips } from "../cuts"
import { box, ellipse } from "../shapes"
import type { CutLedge } from "./ledge"

/** A heavy timber from wall to wall, or with its ends sawn off. */
export const beam: CutLedge = ({ cut, x, y, width, isHeld }) => {
  cut(box(x, y + 12, width, 32), {
    colors: ["#74432e", "#824c32", "#6a3c2c"],
    light: 0.58,
    unlit: 0.7,
    cut: (px, py) =>
      strips(0, 164)(px + (py > y + 28 ? 70 : 0), 0) + (py > y + 28 ? 500 : 0),
    inner: 3,
  })
  const ends = [x + 17, x + width - 17].filter((_, side) => !isHeld[side])
  for (const at of ends) {
    // The rings of the tree
    for (const [size, color] of [
      [17, "#a86a42"],
      [9, "#c08250"],
    ] as const) {
      cut(ellipse(at, y + 28, size, size * 0.94, 18), {
        colors: [color],
        light: 0.62,
        unlit: 0.7,
        lead: 3.5,
      })
    }
  }
}
