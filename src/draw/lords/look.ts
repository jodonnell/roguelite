import type { PointData } from "pixi.js"
import type { LordName } from "@/src/sim/lords"
import type { ShotOf } from "@/src/sim/lords/shots"
import type { AttackOf } from "@/src/sim/revenge/attacks"
import type { Parting } from "../foes/comeApart"
import type { Glass } from "../glass/paintPart"

/*
 * What the rest of the drawing asks about a lord: its words, its hat and its end. How it
 * looks is in `src/draw/foes/`, and what it does beside its moods in `effects/antics/`.
 * These files are asked for early, so they import no figures of foes.
 */

/** What an attack did to somebody, and what it was: "Flattened" by the "belly flop". */
export type Deed = readonly [did: string, deed: string]

/** A hat in the colors into which the foe breaks. */
export type HatOf = (colors: readonly string[]) => Glass

export type LordLook<L extends LordName> = Readonly<{
  /** One says "Huffkin", and "the Tollcrab". */
  isOwnName?: boolean
  /** What everybody calls its attacks. */
  deeds: Readonly<Record<AttackOf<L>, Deed>>
  /** What it says to the family of one that it has felled, with # for that one's name. */
  says: Readonly<{
    /** What it did stands below, in large letters: each of these goes on with that. */
    comes: readonly string[]
    /** It has hit again. */
    pleased: readonly string[]
  }>
  /** What the storybook says of whom it felled, with # for that one's name. Without
   * it there is a plain line. */
  felled?: string
  /** What the teller says as it falls. */
  falls: readonly string[]
  /** One that wakes with a shout takes so long for it. */
  wakeSteps?: number
  /** What lights up of the window behind it. */
  glimmers?: readonly PointData[]
  parting: Parting
  /** It doesn't fall apart. */
  ends?: "stays whole" | "sits down" | "goes to bed" | "runs on"
  /** What only it throws: the colors into which each breaks. */
  shots: Readonly<Record<ShotOf<L>, readonly string[]>>
  /** What the hat lover puts on. */
  hat: HatOf
}>
