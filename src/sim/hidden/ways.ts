import type { FurnitureName } from "@/src/sim/furniture"
import type { HiddenName } from "./names"

/**
 * How a hidden room is found. The sign and the answer are for whoever wants to know
 * what is to be learned, in plain words. No page of the game shows them.
 */
type HiddenRoom = Readonly<{
  sign: string
  answer: string
  /** What stands in another room, and how much room it needs: see `spotsIn`. */
  way: FurnitureName
  aside: number
  over: number
}>

export const hiddenRooms: Readonly<Record<HiddenName, HiddenRoom>> = {
  starRoof: {
    sign: "A hearth without a fire, whose sparks of opal fly up instead of out.",
    answer: "Stand in it and hold up. The flue draws one up to the roof.",
    way: "coldHearth",
    aside: 2,
    over: 5,
  },
  carpBank: {
    sign: "A basin that is lit from below, and whose bubbles sink instead of rising.",
    answer: "Dive into it: jump, and plunge down with a blow.",
    way: "deepBasin",
    aside: 2,
    over: 4,
  },
}
