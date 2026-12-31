import type { FoeName } from "./foes"
import type { RoomName } from "./rooms"

/*
 * The castle has several parts, one behind the other, and each ends in the hall of a
 * lord of its own. To add one, add a line for its lord: what it doesn't say, such as
 * which rooms it is made of, is then as good as anywhere.
 */

export type Part = Readonly<{
  /** The hall of its lord. */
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
    starts: ["porch", "scullery"],
    rooms: [
      "nurseryLine",
      "moveAlong",
      "mendingRoom",
      "cellarBend",
      "eggTimer",
      "flueClimb",
      "giantTable",
      "sunkenKitchen",
      "splitPantry",
      "toadstools",
      "toothyPassage",
      "wickWalk",
      "crookedClimb",
      "goldenNook",
      "honeyCellar",
      "jarPantry",
      "hungryLoft",
      "lateBreakfast",
      "soupWell",
      "twoMinds",
    ],
    foes: [
      "candleback",
      "biter",
      "sloshpot",
      "puddlewick",
      "buttress",
      "crumbailiff",
      "fortywink",
      "pewter",
      "dingle",
      "omnibus",
    ],
  },
  {
    boss: "organLoft",
    name: "The Quiet Floor",
    where: "on the Quiet Floor",
    tale: "Kindly fall over without a sound.",
    starts: ["landing"],
    rooms: [
      "contraryRoom",
      "cuckooStair",
      "moveAlong",
      "bookStairs",
      "fineDesk",
      "greatSpine",
      "inkDrip",
      "longShelves",
      "lowGallery",
      "pageWell",
      "paperBridge",
      "pendulumLoft",
      "bellRopes",
      "ribbonShelves",
      "paperVault",
      "guardedHoard",
      "longFall",
      "pageClimb",
      "redPen",
      "quarterPast",
      "lostSong",
    ],
    foes: [
      "leaflet",
      "overdue",
      "tapewyrm",
      "gavelkind",
      "battledore",
      "eavesdropper",
      "candleback",
      "omnibus",
      "puddlewick",
      "slipsmith",
      "sloshpot",
    ],
  },
  {
    boss: "dryingLoft",
    name: "Under the Roof",
    where: "under the roof",
    tale: "Mind your head. The sky comes in without knocking.",
    starts: ["dumbwaiter"],
    rooms: [
      "dormitory",
      "mendingRoom",
      "cuckooStair",
      "atticBeams",
      "hangingLamps",
      "threeLofts",
      "twinTowers",
      "twoStairs",
      "danceFloor",
      "spikeWell",
      "dryDock",
      "ribbonShelves",
      "crookedClimb",
      "thimbleWell",
      "guardedHoard",
      "hungryLoft",
      "goodRoom",
      "highNoon",
      "longFall",
    ],
    foes: [
      "moonbob",
      "lonesole",
      "dandelord",
      "battledore",
      "eavesdropper",
      "biter",
      "buttress",
      "leaflet",
      "slipsmith",
      "fortywink",
      "sloshpot",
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
      "cuckooStair",
      "nurseryLine",
      "dormitory",
      "twinTowers",
      "crookedClimb",
      "dryDock",
      "twoStairs",
      "bellRopes",
      "spikeWell",
      "toothyPassage",
      "pendulumLoft",
      "atticBeams",
      "flueClimb",
      "threeLofts",
      "ribbonShelves",
      "eggTimer",
      "guardedHoard",
      "thimbleWell",
      "goldenNook",
      "longFall",
      "quarterPast",
      "lostSong",
      "goodRoom",
      "pageClimb",
    ],
    foes: [
      "moonbob",
      "lonesole",
      "dandelord",
      "battledore",
      "buttress",
      "omnibus",
      "dingle",
      "pewter",
      "tapewyrm",
      "biter",
      "leaflet",
    ],
  },
  {
    boss: "recordHall",
    name: "Where It Is Written",
    where: "where it is written",
    tale: "Somebody in here reads the whole day out again, all night.",
    starts: ["margin"],
    rooms: [
      "pendulumLoft",
      "eggTimer",
      "bellRopes",
      "contraryRoom",
      "moveAlong",
      "mendingRoom",
      "longShelves",
      "greatSpine",
      "paperBridge",
      "lowGallery",
      "inkDrip",
      "fineDesk",
      "danceFloor",
      "giantTable",
      "bookStairs",
      "pageWell",
      "hangingLamps",
      "cellarBend",
      "ribbonShelves",
      "paperVault",
      "guardedHoard",
      "jarPantry",
      "redPen",
      "twoMinds",
      "highNoon",
      "quarterPast",
    ],
    foes: [
      "leaflet",
      "overdue",
      "gavelkind",
      "eavesdropper",
      "slipsmith",
      "crumbailiff",
      "fortywink",
      "moonbob",
      "omnibus",
      "puddlewick",
      "candleback",
      "sloshpot",
    ],
  },
]

export const LAST_PART = parts.length - 1

/** A part counts for so many screens on the way to those behind it. */
const SCREENS_BEFORE = 6

/** How far in a room is that is so many screens from the start of its part. */
export const roomsIn = (part: number, away: number) =>
  away + SCREENS_BEFORE * part

/** Whether a room is to be found in this part, as far as that goes. */
export const hasRoom = (part: number, name: RoomName): boolean => {
  if (parts.some(({ boss }) => boss === name)) return parts[part].boss === name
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
