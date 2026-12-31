import { BLOCK, CLEAR_AIR, type LitGlass } from "./paint"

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
  airColumns: columns,
}: Pick<
  LitGlass,
  "shine" | "shinePane" | "clear" | "sun" | "airColumns"
>): Air => {
  const map = new Uint8Array(clear.length * 4)
  for (let block = 0; block < clear.length; block += 1) {
    map[block * 4 + 3] = clear[block] < CLEAR_AIR ? 255 : 0
  }
  const light = new Float32Array(clear.length * 3)
  /** From where light comes into each block: the left one of two, or -1. */
  const above = new Int32Array(clear.length)
  /** How much of it comes from the right one. */
  const parts = new Float32Array(clear.length)
  let aimedAt: number | null = null

  const aim = (aside: number) => {
    if (aside === aimedAt) return
    aimedAt = aside
    for (let block = 0; block < clear.length; block += 1) {
      const column = block % columns
      const row = (block - column) / columns
      const down = (row + 0.5) * BLOCK - sun.y
      const from = column - ((column + 0.5) * BLOCK - sun.x - aside) / down
      const left = Math.floor(from)
      const hasAbove = row > 0 && left >= 0 && left + 1 < columns
      above[block] = hasAbove ? ((row - 1) * columns + left) * 3 : -1
      parts[block] = from - left
    }
  }

  return {
    map,
    /**
     * Each row gets the light of the one above, a little nearer to the sun. A
     * large room has 60,000 blocks, and most are dark in a fight.
     */
    light(panes, aside = 0) {
      aim(aside)
      for (let block = 0; block < clear.length; block += 1) {
        let red = 0
        let green = 0
        let blue = 0
        const from = above[block]
        if (from >= 0) {
          const right = parts[block] * clear[block]
          const left = clear[block] - right
          red = light[from] * left + light[from + 3] * right
          green = light[from + 1] * left + light[from + 4] * right
          blue = light[from + 2] * left + light[from + 5] * right
        }
        const i = block * 3
        const pane = panes[shinePane[block] * 4]
        if (pane > 0) {
          const lit = (pane / 255) * SHINE
          red += shine[i] * lit
          green += shine[i + 1] * lit
          blue += shine[i + 2] * lit
        }
        light[i] = red
        light[i + 1] = green
        light[i + 2] = blue
        const to = block * 4
        map[to] = Math.min(255, red * 255)
        map[to + 1] = Math.min(255, green * 255)
        map[to + 2] = Math.min(255, blue * 255)
      }
    },
  }
}
