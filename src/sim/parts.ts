import type { FoeName } from "./foes"
import type { Beaten } from "./ideas"
import { lordNames, lords } from "./lords"
import type { Lord } from "./lords/lord"
import type { RoomName } from "./rooms"

/*
 * The castle has several parts, one behind the other, and each ends in the hall of a
 * lord of its own. To add one, add a line for its lord: what it doesn't say, such as
 * which rooms it is made of, is then as good as anywhere. A part may have more than one
 * lord: the others say so themselves in `lords/`. They take turns, never two of them at
 * once: see `lordFor`.
 */

export type Part = Readonly<{
  /** The hall of its first lord. */
  boss: RoomName
  name: string
  /** Where one is there, to be said of who fell: "on the Quiet Floor". */
  where: string
  /** One funny line about it, told once on coming in. */
  tale: string
  /** Where one comes into it. */
  starts: readonly RoomName[]
  /** Its rooms and foes, besides those that are at home in no part. */
  rooms?: readonly RoomName[]
  foes?: readonly FoeName[]
}>

export const parts: readonly Part[] = [
  {
    boss: "bellChamber",
    name: "Below Stairs",
    where: "below stairs",
    tale: "Something down here is still on the boil.",
    starts: ["frontHall"],
    rooms: [
      "porch",
      "scullery",
      "giantTable",
      "sunkenKitchen",
      "splitPantry",
      "toadstools",
      "wickWalk",
      "cellarBend",
      "flueClimb",
      "crookedClimb",
      "toothyPassage",
      "eggTimer",
      "lateBreakfast",
      "soupWell",
      "twoMinds",
      "goldenNook",
      "honeyCellar",
      "ovenDoor",
      "jarPantry",
    ],
    foes: [
      "candleback",
      "sloshpot",
      "puddlewick",
      "crumbailiff",
      "pewter",
      "yolkel",
      "inglecrook",
      "dustpanic",
      "mortarboard",
    ],
  },
  {
    boss: "organLoft",
    name: "The Quiet Floor",
    where: "on the Quiet Floor",
    tale: "Kindly fall over without a sound.",
    starts: ["landing"],
    rooms: [
      "bookStairs",
      "fineDesk",
      "greatSpine",
      "inkDrip",
      "longShelves",
      "lowGallery",
      "danceFloor",
      "longFall",
      "pageClimb",
      "moveAlong",
      "lostSong",
      "paperVault",
      "guardedHoard",
      "quietPlease",
      "thimbleWell",
    ],
    foes: [
      "overdue",
      "eavesdropper",
      "hushpuppet",
      "lumbago",
      "leaflet",
      "biter",
      "dustpanic",
      "mortarboard",
    ],
  },
  {
    boss: "dryingLoft",
    name: "Under the Roof",
    where: "under the roof",
    tale: "Mind your head. The sky comes in without knocking.",
    starts: ["dumbwaiter"],
    rooms: [
      "dollsHouse",
      "ironingDay",
      "atticBeams",
      "hangingLamps",
      "threeLofts",
      "ribbonShelves",
      "danceFloor",
      "spikeWell",
      "toothyPassage",
      "dormitory",
      "nurseryLine",
      "mendingRoom",
      "doubleBed",
      "goodRoom",
      "hungryLoft",
      "thimbleWell",
      "paperVault",
    ],
    foes: [
      "battledore",
      "hatboa",
      "skylurk",
      "lonesole",
      "tapewyrm",
      "fortywink",
      "highstrung",
      "blunderbust",
    ],
  },
  {
    // All that is heavy ends up there, from every other part.
    boss: "weighHouse",
    name: "Over the Roofs",
    where: "over the roofs",
    tale: "The moon used to hang up here. It was heavier than it looked.",
    starts: ["ridge"],
    rooms: [
      "vaneRoof",
      "chimneyRow",
      "bellRopes",
      "dryDock",
      "twinTowers",
      "twoStairs",
      "spikeWell",
      "highNoon",
      "snoringRoof",
      "lostSong",
      "cuckooStair",
      "guardedHoard",
      "thimbleWell",
    ],
    foes: [
      "moonbob",
      "dandelord",
      "rodomontade",
      "sockdolager",
      "buttress",
      "dingle",
      "highstrung",
      "blunderbust",
    ],
  },
  {
    boss: "recordHall",
    name: "Where It Is Written",
    where: "where it is written",
    tale: "Somebody in here reads the whole day out again, all night.",
    starts: ["margin"],
    rooms: [
      "tornDays",
      "writingMachine",
      "countingRoom",
      "pageWell",
      "paperBridge",
      "pendulumLoft",
      "quarterPast",
      "redPen",
      "runOn",
      "contraryRoom",
      "cuckooStair",
      "guardedHoard",
      "paperVault",
    ],
    foes: [
      "gavelkind",
      "circumspect",
      "rubric",
      "slipsmith",
      "omnibus",
      "alphabite",
      "highstrung",
      "blunderbust",
    ],
  },
]

export const LAST_PART = parts.length - 1

/** The halls of all lords that may be at the end of this part, the first one first. */
export const lordsOf = (part: number): readonly RoomName[] => {
  const here = lordNames.map((name): Lord => lords[name])
  const halls = here.filter((one) => one.part === part).map(({ hall }) => hall)
  return [...new Set([parts[part].boss, ...halls])]
}

/** The part that ends in this hall, or -1 if none does. */
export const partOfLord = (hall: RoomName): number =>
  parts.findIndex((_, part) => lordsOf(part).includes(hall))

/** So often a family meets the first lord of a part, before the others come too. */
const FIRST_MEETINGS = 2

/**
 * Which lord is at the end of this part, for a family that has met these, each as often as
 * it is named and the last of them last. From the third meeting on they take turns, or as
 * soon as the first is beaten.
 */
export const lordFor = (
  part: number,
  met: readonly RoomName[],
  beaten: Beaten,
): RoomName => {
  const halls = lordsOf(part)
  const [first] = halls
  const meetings = met.filter((hall) => halls.includes(hall)).length
  if (meetings < FIRST_MEETINGS && !beaten[first]) return first
  // Who hasn't been met for the longest time is next.
  return halls.toSorted((a, b) => met.lastIndexOf(a) - met.lastIndexOf(b))[0]
}

/** Whether a room is to be found in this part, as far as that goes. */
export const hasRoom = (part: number, name: RoomName): boolean => {
  const end = partOfLord(name)
  if (end >= 0) return end === part
  const { starts, rooms } = parts[part]
  if (parts.some((one) => one.starts.includes(name))) {
    return starts.includes(name)
  }
  const isAnywhere = parts.every((one) => !one.rooms?.includes(name))
  return !rooms || isAnywhere || rooms.includes(name)
}

/** The same for a foe. */
export const hasFoe = (part: number, name: FoeName): boolean => {
  const { foes } = parts[part]
  const isAnywhere = parts.every((one) => !one.foes?.includes(name))
  return !foes || isAnywhere || foes.includes(name)
}
