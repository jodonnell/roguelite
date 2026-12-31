import { bigThimble } from "@/src/draw/heroes/knacks/yarn/oddGlass"
import { limb } from "@/src/draw/glass/shapes"
import { type FindLook, pane } from "./look"

/** His plume is still on it. */
export const knightsThimble: FindLook = {
  colors: ["#ffd45a", "#fff6d8", "#7fe8d8"],
  emblem: [
    pane(
      limb([0, -58, 14, -84, 48, -84, 74, -52], [5, 12, 14, 3]),
      ["#48c8b8", "#7fe8d8"],
      { painted: { deep: "#1c5a7a", high: "#e0fff6" } },
    ),
    ...bigThimble,
  ],
}
