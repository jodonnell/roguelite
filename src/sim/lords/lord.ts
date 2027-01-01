import type { FoeName } from "@/src/sim/foes"
import type { Matter } from "@/src/sim/foes/madeOf"
import type { FurnitureName } from "@/src/sim/furniture"
import type { IdeaName } from "@/src/sim/ideas"
import type { RoomName } from "@/src/sim/rooms"
import type { TrinketName } from "@/src/sim/trinkets"

/*
 * What the rest of the rules asks about a lord. How it fights is in `src/sim/foes/`.
 * These files hold only words and numbers, so that everybody can ask them: they import
 * nothing but types.
 */

/** What somebody's husband has heard of it. It is all true. */
export type Gossip = Readonly<{ fear: string; worth: string; aim: string }>

/** The attacks by which it is remembered, and which it remembers itself. */
export type Attacks = Readonly<{
  /** All that can fell somebody, each by the name that it has in the rules. */
  known: readonly string[]
  /** Parts of one of these that have a name of their own. */
  as?: Readonly<Record<string, string>>
  /**
   * What it opens with in place of those that come only late, or need something that
   * isn't there at the start: what looks most like it.
   */
  instead?: Readonly<Record<string, string>>
  /** Those that it can do from the start if it has thought of this: see `ideas.ts`. */
  ideas?: Readonly<Record<string, IdeaName>>
}>

/** Something that only this lord throws. */
export type LordShot = Readonly<{
  /** Cut, it flies back at whoever is nearest, and does this part of a blow there. */
  batted?: number
  /** No blade and no bell stops it. */
  isUncut?: boolean
  /** What it is once the magpie has it, if not brass. */
  trinket?: TrinketName
}>

export type Lord = Readonly<{
  /** At the end of which part it may be, from 0 on. Who isn't met on the way has none. */
  part?: number
  hall: RoomName
  /** The other one of a pair, under whose name both of them remember. */
  seat?: FoeName
  /** How it breaks, to the eye and to the ear. */
  madeOf: Matter
  /** What can be stolen from it. */
  pocket: TrinketName
  /** One of a pair is enough. */
  gossip?: Gossip
  attacks: Attacks
  /** What it does by a piece of its hall, as one of its attacks. */
  byPieces?: Partial<Readonly<Record<FurnitureName, string>>>
  /** What only it throws, by what each is drawn as. */
  shots?: Readonly<Record<string, LordShot>>
}>
