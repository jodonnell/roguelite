import { strips } from "../cuts"
import { box } from "../shapes"
import type { CutLedge } from "./ledge"

/** The top of a long table: one dark plank after the other. Its legs belong to the room. */
export const table: CutLedge = ({ cut, x, y, width }) => {
  cut(box(x - 6, y + 12, width + 12, 20), {
    colors: ["#6c4058", "#784a5e", "#603a54"],
    light: 0.7,
    unlit: 0.82,
    cut: strips(0, 160),
    inner: 3,
  })
}
