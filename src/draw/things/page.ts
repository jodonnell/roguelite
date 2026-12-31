import { CELL } from "@/src/sim/grid"
import { line } from "../glass/brush"
import type { Glass } from "../glass/paintPart"

/** How thick a page is, and how far its corners curl up over it. */
const THICK = 15
const CURL = 10

/** The middle of a page is so far below its top, on which the hero stands. */
export const PAGE_MIDDLE = (THICK - CURL) / 2

const made = new Map<number, Glass>()

/**
 * A page of a book from its edge, this many cells long, with 0 in the middle of
 * its height. Pale all over, and stitched in violet, by hand: a platform that holds is gold
 * above and green below.
 */
export const pageGlass = (cells: number): Glass => {
  const known = made.get(cells)
  if (known) return known
  const length = cells * CELL - 6
  const top = CURL - PAGE_MIDDLE - THICK / 2
  const bottom = top + THICK
  const stitches = Math.floor((length - 40) / 28)
  const from = (length - (stitches - 1) * 28) / 2
  const page: Glass = [
    {
      points: [
        -5,
        top - CURL,
        4,
        top - 2,
        22,
        top,
        length - 22,
        top,
        length - 4,
        top - 2,
        length + 5,
        top - CURL,
        length + 1,
        bottom - 3,
        length - 12,
        bottom,
        12,
        bottom,
        -1,
        bottom - 3,
      ],
      colors: ["#f2e2c0"],
      isSharp: true,
      light: 1.2,
      outer: 4.5,
      painted: {
        deep: "#8a609a",
        high: "#fffbe8",
        round: 6,
        strokes: Array.from({ length: stitches }, (_, i) => {
          const x = from + i * 28
          const y = (top + bottom) / 2
          return line([x - 7, y + 1.5, x, y, x + 7, y - 1.5], 3.4, {
            paint: "#7a3aa8",
          })
        }),
      },
    },
  ]
  made.set(cells, page)
  return page
}
