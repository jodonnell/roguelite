import type { FoeName } from "./foes"
import type { QuirkName } from "./quirks"
import type { RoomName } from "./rooms"
import type { UpgradeName } from "./upgrades"
import type { WeaponName } from "./weapons"

/*
 * When things open, so that each of the first ten heirs meets something that
 * nobody of the family has met before. To change the order, move a name to
 * another heir: all else follows. What is new to an heir is sure to be in its
 * castle. What has no place here comes by itself: see `sinceOf`. Heroes hatch in the tail
 * of the hen: see `upgrades/tree.ts`.
 */

/*
 * From the second heir on, there is one new thing of this kind for each at most. A family
 * begins weak, so what helps it comes first, and then a danger and a gift take turns.
 * What changes a fight that one knows comes before what is a game of its own, and who
 * sells something comes last, when there is gold to spend:
 *
 * - things to wear, as they stay in the family, and the next one has them too
 * - finds, as they change how a hero plays, and make up for all that isn't there yet
 * - halls that shut: known foes, but one can't walk away
 * - champions, who leave something to wear
 * - somebody to talk to, after four castles full of foes
 * - foes that work together, which asks for eyes on two of them
 * - found spells, with a key of their own
 * - rooms in which the castle is the foe, and all else is known
 * - the seller
 */

/** What there is besides names: each of them is a word that the rules ask for. */
export type Custom =
  /** Weapons that stand about, and what a won room leaves of them. */
  | "weapons"
  /** Somebody who lives there and has something to say. */
  | "folk"
  /** Bundles with three cards in them. */
  | "finds"
  /** Things to wear, in treasure rooms and where the last foe of a room falls. */
  | "gear"
  /** Lecterns with a spell on them. */
  | "spells"
  /** Rooms in which the castle itself is the foe. */
  | "traps"
  /** Auntie Drizzle, who sells more of them. */
  | "seller"
  /** A hall that shuts its gates. */
  | "siege"
  /** Foes that do something together. */
  | "pairs"
  /** Foes with a crown. */
  | "champions"

type Names = Readonly<{
  quirk: QuirkName
  foe: FoeName
  weapon: WeaponName
  upgrade: UpgradeName
  room: RoomName
  custom: Custom
}>
export type Sort = keyof Names
type Page = { readonly [One in Sort]?: readonly Names[One][] }

/** One page for each heir, the first of the family first. */
const PAGES: readonly Page[] = [
  {
    quirk: ["storyteller"],
    foe: ["candleback", "biter", "sloshpot"],
    weapon: ["pretzel"],
    room: ["bellChamber"],
    custom: ["weapons"],
  },
  {
    quirk: ["springHeels", "featherlight"],
    foe: ["puddlewick"],
    weapon: ["clapper", "steeple"],
    room: ["giantTable"],
    upgrade: ["cloudBoots", "whetstone", "porridge", "quiltedVest"],
    custom: ["gear"],
  },
  {
    quirk: ["mothFriend", "goose"],
    foe: ["leaflet"],
    room: ["paperBridge"],
    upgrade: ["deepPurse"],
    custom: ["finds"],
  },
  {
    quirk: ["exaggerates", "hatLover"],
    foe: ["moonbob"],
    room: ["organLoft"],
    upgrade: ["swallowRibbon"],
    custom: ["siege"],
  },
  {
    quirk: ["goodNapper", "lateShadow"],
    foe: ["buttress"],
    weapon: ["ladle"],
    room: ["dryDock"],
    upgrade: ["dogEar"],
    custom: ["champions"],
  },
  {
    quirk: ["hiccups", "greenFingers", "magnetic"],
    foe: ["dingle"],
    room: ["dryingLoft"],
    custom: ["folk"],
  },
  {
    quirk: ["knocksFirst", "jarTalker"],
    foe: ["omnibus"],
    weapon: ["weathercock"],
    room: ["weighHouse"],
    custom: ["pairs"],
  },
  {
    quirk: ["greatAunt", "hearsWaltz", "onStage"],
    foe: ["overdue"],
    room: ["sunkenKitchen"],
    custom: ["spells"],
  },
  {
    quirk: ["holeInPocket", "ownCloud", "clockwork"],
    room: ["pendulumLoft", "recordHall"],
    custom: ["traps"],
  },
  {
    quirk: ["mightySneeze", "wellMannered"],
    weapon: ["woodpecker"],
    room: ["danceFloor"],
    custom: ["seller"],
  },
]

/** The parts of a boss that fights in more than one body come with its room. */
const WITH_ROOM: Readonly<Partial<Record<FoeName, RoomName>>> = {
  tollcrab: "bellChamber",
  huffkin: "organLoft",
  treble: "organLoft",
  eiderdowager: "dryingLoft",
  hundredwight: "weighHouse",
  stenotaph: "recordHall",
}

/** What has no place of its own is spread over the pages from this one on. */
const SPREAD_FROM = 3

/** The same number for the same name, wherever that is asked. */
const numberOf = (name: string) =>
  [...name].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 997, 7)

/** How many heirs have to go before one that meets this. */
export const sinceOf = <One extends Sort>(
  sort: One,
  name: Names[One],
): number => {
  const boss = sort === "foe" ? WITH_ROOM[name as FoeName] : undefined
  if (boss) return sinceOf("room", boss)
  const page = PAGES.findIndex((one) =>
    (one[sort] as readonly string[] | undefined)?.includes(name),
  )
  if (page >= 0) return page
  // There are rooms enough to have many from the second castle on, and an upgrade
  // says itself what it waits for.
  if (sort === "room") return 1
  if (sort === "upgrade") return 0
  return SPREAD_FROM + (numberOf(name) % (PAGES.length - SPREAD_FROM))
}

/** What there is for an heir, and what of it is new to the family. */
export type Almanac = Readonly<{
  has: <One extends Sort>(sort: One, name: Names[One]) => boolean
  isNew: <One extends Sort>(sort: One, name: Names[One]) => boolean
}>

/** The almanac for an heir whom so many have gone before. */
export const almanacFor = (gone: number): Almanac => ({
  has: (sort, name) => sinceOf(sort, name) <= gone,
  isNew: (sort, name) => sinceOf(sort, name) === gone,
})
/** After so many heirs, all has been met long ago. */
export const MANY_GONE = 1000
export const ALL_OPEN = almanacFor(MANY_GONE)
