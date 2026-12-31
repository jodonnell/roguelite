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
  backOfPictures: {
    sign: "A picture that hangs crooked, with light at one edge that isn't the lamp's.",
    answer:
      "Strike it. It slips aside, and one can jump into the hole behind it.",
    way: "crookedPicture",
    aside: 2,
    over: 6,
  },
  quiltHills: {
    sign: "A bed with nobody in it, whose quilt breathes.",
    answer: "Stand on it, and do nothing at all until it has swallowed you.",
    way: "warmBed",
    aside: 2,
    over: 5,
  },
  leaveOne: {
    sign: "A slab that sticks out of the floor, and wobbles over some light.",
    answer: "Jump on it three times, or plunge onto it once.",
    way: "looseSlab",
    aside: 2,
    over: 5,
  },
  thirteenth: {
    sign: "A clock that has stopped, with thirteen hours on its face.",
    answer: "Strike it on, hour by hour, until it is thirteen.",
    way: "stoppedClock",
    aside: 1,
    over: 6,
  },
  smallHouse: {
    sign: "A mouse hole with a light on in it, and a doormat.",
    answer: "Kneel before it, until one is small enough.",
    way: "mouseDoor",
    aside: 1,
    over: 3,
  },
  underTheBed: {
    sign: "A bed that is only lead, and a small lamp beside it.",
    answer:
      "Strike the lamp over to it, and kneel. It takes three things that belong to Nobody.",
    way: "leadBed",
    aside: 2,
    over: 4,
  },
  otherSide: {
    sign: "In the first room of a castle, somebody knocks at the wall for who stands still: two, one, three.",
    answer: "Strike that wall in the same way.",
    way: "knockingWall",
    aside: 0,
    over: 4,
  },
}
