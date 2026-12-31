import { strips } from "../cuts"
import { box } from "../shapes"
import type { CutLedge } from "./ledge"

/** So far apart its brackets are at most. */
const BRACKETS = 200

/** A board on brackets, let into the wall behind it. */
export const shelf: CutLedge = ({ cut, hues, x, y, width }) => {
  const count = Math.max(2, Math.ceil(width / BRACKETS) + 1)
  for (let i = 0; i < count; i += 1) {
    const at = x + 24 + ((width - 48) * i) / (count - 1)
    cut([at - 22, y + 24, at + 22, y + 24, at + 6, y + 50, at - 6, y + 50], {
      colors: hues.column,
      light: 0.42,
      unlit: 0.62,
      lead: 4,
    })
  }
  cut(box(x - 4, y + 12, width + 8, 17), {
    colors: ["#9a6442", "#a66e48", "#8c5a3c"],
    light: 0.88,
    unlit: 0.94,
    cut: strips(0, 118),
    inner: 3,
  })
}
