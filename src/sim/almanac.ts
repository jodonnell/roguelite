import { type FoeName, foes } from "./foes"
import type { FoeKind } from "./foes/foe"
import type { QuirkName } from "./quirks"
import { hasFoe, hasRoom } from "./parts"
import type { RoomName } from "./rooms"
import type { UpgradeName } from "./upgrades"

/*
 * When things open, so that each of the first ten heirs meets something that
 * nobody of the family has met before. To change the order, move a name to
 * another heir: all else follows. What is new to an heir is sure to be in its
 * castle. What has no place here comes by itself: see `sinceOf`. The rooms and foes of
 * the parts further in, see `parts.ts`, are met by whoever gets there first. Heroes hatch
 * in the tail of the hen: see `upgrades/tree.ts`.
 */

/*
 * From the second heir on, there is one new thing of this kind for each at most. A family
 * begins weak, so what helps it comes first, and then a danger and a gift take turns.
 * What changes a fight that one knows comes before what is a game of its own, and who
 * sells something comes last, when there is gold to spend:
 *
 * - blueprints, as what is made of them stays in the family for good
 * - finds, as they change how a hero plays, and make up for all that isn't there yet
 * - foes that work together, which asks for eyes on two of them, while there are still few
 * - champions, who may have a blueprint
 * - somebody to talk to, after four castles full of foes
 * - halls that shut and send wave after wave, once a family has what it takes
 * - found spells, with a key of their own
 * - rooms in which the castle is the foe, and all else is known
 * - the seller
 */

/** What there is besides names: each of them is a word that the rules ask for. */
export type Custom =
  /** Somebody who lives there and has something to say. */
  | "folk"
  /** Bundles with three cards in them. */
  | "finds"
  /** Blueprints of things to wear, one in each part. */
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
  /** Who smells gold, and comes after it: see `hunter/`. */
  | "hunter"

type Names = Readonly<{
  quirk: QuirkName
  foe: FoeName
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
    foe: ["candleback", "biter", "sloshpot", "yolkel"],
  },
  {
    quirk: ["springHeels", "featherlight", "brassBand"],
    foe: ["puddlewick", "vespergilt"],
    room: ["giantTable"],
    upgrade: ["cloudBoots", "whetstone", "porridge", "quiltedVest"],
    custom: ["gear", "hunter"],
  },
  {
    quirk: ["mothFriend", "goose", "neverUnpacked"],
    foe: ["crumbailiff", "dustpanic"],
    room: ["flueClimb"],
    upgrade: ["deepPurse"],
    custom: ["finds"],
  },
  {
    quirk: ["exaggerates", "hatLover", "neverRinsed"],
    foe: ["pewter"],
    room: ["toadstools"],
    upgrade: ["swallowRibbon"],
    custom: ["pairs"],
  },
  {
    quirk: ["goodNapper", "lateShadow", "giantSteps"],
    foe: ["buttress", "mortarboard"],
    room: ["cellarBend"],
    upgrade: ["dogEar"],
    custom: ["champions"],
  },
  {
    quirk: ["hiccups", "greenFingers", "magnetic"],
    foe: ["dingle", "inglecrook"],
    room: ["honeyCellar"],
    custom: ["folk"],
  },
  {
    quirk: ["knocksFirst", "jarTalker", "birthday"],
    foe: ["omnibus"],
    room: ["weighHouse", "longRoofs", "eggTimer"],
    custom: ["siege"],
  },
  {
    quirk: ["greatAunt", "hearsWaltz", "onStage"],
    foe: ["fortywink"],
    room: ["sunkenKitchen", "wakingRoom"],
    custom: ["spells"],
  },
  {
    quirk: ["holeInPocket", "ownCloud", "clockwork"],
    room: ["crookedClimb"],
    custom: ["traps"],
  },
  {
    quirk: ["mightySneeze", "wellMannered"],
    room: ["jarPantry"],
    custom: ["seller"],
  },
]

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
  // There is a lord in every part.
  if (sort === "foe" && (foes[name as FoeName] as FoeKind).isBoss) return 0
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

/** Who gets into the next part of the castle is ready for as much as so many heirs. */
const READY_WITH_EACH = 2

/**
 * The almanac for an heir whom so many have gone before, in this part of the castle.
 * Each part has rooms and foes of its own. Those of the first open one after the
 * other, and further in all of them are there.
 */
export const almanacFor = (gone: number, part = 0): Almanac => {
  const ready = gone + READY_WITH_EACH * part
  const before = part === 0 ? gone - 1 : ready - READY_WITH_EACH
  const isHome = (sort: Sort, name: string) => {
    if (sort === "room") return hasRoom(part, name as RoomName)
    return sort !== "foe" || hasFoe(part, name as FoeName)
  }
  const isPlace = (sort: Sort) => sort === "room" || sort === "foe"
  return {
    has: (sort, name) =>
      isHome(sort, name) &&
      ((part > 0 && isPlace(sort)) || sinceOf(sort, name) <= ready),
    isNew(sort, name) {
      const since = sinceOf(sort, name)
      return isHome(sort, name) && since > before && since <= ready
    },
  }
}
/** After so many heirs, all has been met long ago. */
export const MANY_GONE = 1000
/** All that there is, wherever it is at home. */
export const ALL_OPEN: Almanac = { has: () => true, isNew: () => false }
