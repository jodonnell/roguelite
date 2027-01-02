import type { Spot } from "./castle"
import type { Heir } from "./heirs"
import type { RoomName } from "./rooms"
import type { UpgradeName } from "./upgrades"

/*
 * The castle that the first heir of a family comes to is always the same. Its first
 * rooms teach by what is in them: none can be left without having done the one thing
 * that it is made for. After them it is a castle like any other.
 */

/** The start comes first, and the boss last. */
export const FIRST_CASTLE: readonly Spot[] = [
  // To run, to jump and to hit.
  { template: "cloakroom", column: 0, row: 0 },
  // To watch for red, and to fight one foe.
  { template: "longWelcome", column: 1, row: 0 },
  // To drop through a shelf, and to plunge, which is good against a Sloshpot too.
  { template: "pantryDrop", column: 2, row: 0 },
  // The map, to bounce, and several at once: some that come near, and one that spits.
  { template: "bandRoom", column: 2, row: 1 },
  // To hit in the middle of a jump, for a foe that flies.
  { template: "spareRoom", column: 1, row: 1 },
  // To strike up at who stands on a shelf, and to use all of it.
  { template: "guardRoom", column: 3, row: 1 },
  // To see how large the castle is.
  { template: "giantTable", column: 4, row: 0 },
  { template: "bellChamber", column: 6, row: 1 },
]

/** Here one learns, so foes are as kind as they get. After them the castle bites. */
export const LESSONS: readonly RoomName[] = [
  "cloakroom",
  "longWelcome",
  "pantryDrop",
  "spareRoom",
]

/**
 * To heal: here a cake lies, every time. It is on the one way out of the first fight with
 * several, and a walk back from the guards for whoever wasn't hurt yet.
 */
export const FIRST_CAKE = { room: "bandRoom", column: 29, row: 8 } as const

/**
 * Here nobody comes along once the first foes have fallen. It is right before the lord, whom
 * half of the first heirs never got to see.
 */
export const IN_ONE_GO: readonly RoomName[] = ["giantTable"]

/** No room of it has more foes than this. */
export const MOST_AT_FIRST = 7
/**
 * So is it for the heir after this one. But there some come along, which don't yet in the
 * first castle, and so it is a step up all the same.
 */
export const THINNED = 1

/** Whoever stood nearest to the gate. */
export const FIRST_HEIR: Heir = {
  name: "Barnaby Underbell",
  hero: "bellguard",
  quirk: "storyteller",
}

/**
 * What a family is led to buy first, and what the first heir always leaves enough
 * gold for: a new move, which is felt with the first jump.
 */
export const FIRST_UPGRADE: UpgradeName = "cloudBoots"
