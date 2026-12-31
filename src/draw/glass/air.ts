import { AIR_COLUMNS, AIR_ROWS, BLOCK, CLEAR_AIR, type Painted } from "./paint"

/** How much light each block of a lit pane throws. */
const SHINE = 0.045

type Air = Readonly<{
  /** The light in each block: red, green and blue, and whether it falls on stone. */
  map: Uint8Array<ArrayBuffer>
  /**
   * Works it out anew. `panes` has four bytes for each, first how lit it is.
   * The sun may have gone aside, which turns the beams.
   */
  light: (panes: Uint8Array, aside?: number) => void
}>

/** The colored light that lit panes throw into what is in front of them. */
export const createAir = ({
  shine,
  shinePane,
  clear,
  sun,
}: Pick<Painted, "shine" | "shinePane" | "clear" | "sun">): Air => {
  const map = new Uint8Array(AIR_COLUMNS * AIR_ROWS * 4)
  for (let block = 0; block < clear.length; block += 1) {
    map[block * 4 + 3] = clear[block] < CLEAR_AIR ? 255 : 0
  }
  const light = new Float32Array(AIR_COLUMNS * AIR_ROWS * 3)

  return {
    map,
    /** Each row gets the light of the one above, a little nearer to the sun. */
    light(panes, aside = 0) {
      const sunX = sun.x + aside
      for (let row = 0; row < AIR_ROWS; row += 1) {
        const down = (row + 0.5) * BLOCK - sun.y
        for (let column = 0; column < AIR_COLUMNS; column += 1) {
          const block = row * AIR_COLUMNS + column
          const slope = ((column + 0.5) * BLOCK - sunX) / down
          const from = column - slope
          const left = Math.floor(from)
          const part = from - left
          const hasAbove = row > 0 && left >= 0 && left + 1 < AIR_COLUMNS
          const above = (block - column - AIR_COLUMNS + left) * 3
          const lit = (panes[shinePane[block] * 4] / 255) * SHINE
          for (let color = 0; color < 3; color += 1) {
            const i = block * 3 + color
            const coming = hasAbove
              ? light[above + color] * (1 - part) +
                light[above + 3 + color] * part
              : 0
            light[i] = coming * clear[block] + shine[i] * lit
            map[block * 4 + color] = Math.min(255, light[i] * 255)
          }
        }
      }
    },
  }
}
