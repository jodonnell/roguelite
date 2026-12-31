import { fan } from "@/src/draw/glass/cuts"
import type { Emblem } from "./emblem"

/** For an upgrade that has no picture of its own yet: a cut stone. */
export const plain: Emblem = {
  feather: ["#5a78c4", "#6a8ad0", "#4a6ab4"],
  draw(cut) {
    cut([0, -44, 36, -14, 24, 34, 0, 44, -24, 34, -36, -14], {
      colors: ["#9ad4f0", "#c4ecff", "#6ab8e4"],
      light: 1,
      cut: fan(0, -4, 6, [16]),
    })
  },
}
