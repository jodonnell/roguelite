import { mixColors } from "@/src/draw/between"
import { looksOf } from "@/src/draw/parts"

/*
 * The map has the two colors of the part of the castle that it shows. The bright one is
 * where the hero is, and what is new. The deep one is where somebody has been.
 */

export const LEAD = "#120e24"
export const PALE = "#fff6dc"
/** Only the boss is red. */
export const DANGER = 0xc8283f

export type MapColors = Readonly<{
  bright: number
  deep: number
  /** What is seen through a room that nobody has been in. */
  empty: number
}>

/** So much of the bright one is in the deep one, or it is lost in the dark. */
const LIFTED = 0.22

export const mapColors = (part: number): MapColors => {
  const { glass, light } = looksOf(part)
  return {
    bright: mixColors(light[0], PALE, 0.12),
    deep: mixColors(glass[1], light[0], LIFTED),
    empty: mixColors(LEAD, glass[1], 0.2),
  }
}
