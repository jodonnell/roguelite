import { strips } from "../glass/cuts"
import { box } from "../glass/shapes"
import { cutGlass } from "./cutGlass"

/** The bright edge of what can be stood on, whose top is at 0. */
export const goldEdge = (left: number, right: number) =>
  cutGlass((cut) =>
    cut(box(left, 0, right - left, 15), {
      colors: ["#ffd564", "#ffc23e", "#ffe08a", "#f5ae32"],
      light: 1,
      cut: strips(0, 58),
    }),
  )
