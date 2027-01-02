import type { Foe } from "@/src/sim/foes/foe"
import type { Glass } from "../glass/paintPart"
import type { Glow } from "../glass/spill"
import type { Ease } from "../pose"
import type { Flinch } from "./flinch"
import type { Flung } from "./flung"

/*
 * What a foe is cut from, and how that moves: all that a monster says of itself.
 */

/** What a part can do: be moved, turned, and made wider or taller. */
export type Place = Readonly<{
  x: number
  y: number
  turn: number
  wide: number
  tall: number
  /** How far the back of a part that `curls` is bent, and then its neck. */
  bend: number
  curl: number
}>
/** How far each part is off its place. What isn't named is where it belongs. */
export type Pose = Readonly<Record<string, Partial<Place>>>

/** One glass, or one for each look: a mood, or a mood and an attack. */
type Looks = Readonly<Record<string, Glass>>

/** A piece of a foe. It hangs from its 0, 0, and what is on it moves with it. */
export type FoePart = Readonly<{
  glass?: Glass
  /** Another glass for each look, as for eyes. It has to have one for "idle". */
  looks?: Looks
  /** Which of those it has now, if that isn't by its mood: none if this gives none. */
  wears?: (foe: Foe) => string | undefined
  /** And which of them it has as it falls apart. */
  falls?: string
  /** It stays on what it is fastened to, also as the foe falls apart. */
  clings?: boolean
  /** What it is fastened to, which has to be named before it. */
  on?: string
  /** Where on that, from its 0, 0. */
  at?: readonly [number, number]
  /** It lies under what it is fastened to. */
  isBehind?: boolean
  /** It comes after all else, and swings: 0.1 is stiff, and 1 is limp. */
  late?: number
  /** Late parts hang straight down, however they are held. */
  hangs?: boolean
  /** The way that it points, so that wind can take it. Up if it isn't said. */
  points?: number
  /** It hops up and down on its place by itself, this much. */
  hops?: number
  /**
   * It bends: the way that each of its joints points at rest. Its shapes lie along
   * the x axis, from 0.
   */
  bends?: readonly number[]
  /** What bends is about as broad as it is long, and its end is cut straight. */
  isBroad?: boolean
  /**
   * It is one thick body, with so many joints, and its poses bend it: see `band.ts`. Its
   * shapes lie along the x axis, and it stands on its 0, 0.
   */
  curls?: number
  /** Where on a body that curls this is fastened: from 0, its back end, to 1. */
  along?: number
  /** Its eyes close at their middle, or else "down", to its 0, 0, if they stand on that. */
  blinks?: boolean | "down"
  /**
   * How far it moves towards the hero, whom it keeps an eye on. What blinks does that by
   * itself.
   */
  gazes?: number
  /** How far it turns up or down to the hero, as a part of the way there. */
  nods?: number
  /** Nothing of it is left when the foe falls. */
  isLost?: boolean
  /** It is there only now and then. While it has no size, no time is spent on it. */
  isSeldom?: boolean
  /**
   * It is nothing but light of this color, as flames and sounds are. Only that may
   * be far outside of where the foe can be hit.
   */
  light?: string
  /** How bright the glow around that is, from 0 to 1. */
  shine?: number
  /**
   * It lies on a larger part, as what is in a face does: so it has no edge of its own
   * around it, which nobody would see, and which takes time to draw.
   */
  isInner?: boolean
}>

/** What a foe does right now, for all that goes on by itself. */
export type Moment = Readonly<{
  foe: Foe
  /** In steps. Each foe has a time of its own, so that no two move alike. */
  time: number
  /** How far it has walked, in pixels. */
  walked: number
  /** Its speed. */
  ahead: number
  down: number
  /** Where the last blow throws it. */
  flung: Flung
}>

type KeyPose = Readonly<{
  pose: Pose
  /** How many steps it takes to get there. */
  steps?: number
  ease?: Ease
}>

type FoePose = KeyPose &
  Readonly<{
    /**
     * Where it goes from there, one after the other, each from so many steps of the mood
     * on: as in a wind-up that gathers, holds its breath, and is about to let go.
     */
    next?: readonly (KeyPose & Readonly<{ after: number }>)[]
  }>

/**
 * A foe cut from glass. It faces right, with the middle of its feet at 0, 0.
 * Later parts lie on top of earlier ones.
 */
export type FoeGlass = Readonly<{
  parts: Readonly<Record<string, FoePart>>
  /** The parts that a thief takes, and that it is without for a while. */
  trick?: readonly string[]
  /** The parts that keep blows off: these light up as one does nothing. */
  guards?: readonly string[]
  /** It pulls a face of its own as it is hit, so its eyes are left as that has them. */
  grimaces?: boolean
  /** Whether it hangs in the air now: then what reaches down from it doesn't lift it. */
  hovers?: (foe: Foe) => boolean
  /** How far it is squashed by blows and falls. Most foes do that by 1. */
  gives?: number
  /** Its parts are drawn larger than they are in a room. */
  scale?: number
  /**
   * For each mood. "windup toll" goes before "windup", for foes with more than
   * one attack. "all" is the foe itself, which turns about its feet.
   */
  poses: Readonly<Record<string, FoePose>>
  /** What moves all the time: added to the pose. */
  stirs?: (moment: Moment) => Pose
  /**
   * The same for a lord, who swings to and fro after a blow, and what hangs on him later.
   * It is `true` if what stirs him does that already. He wears his "hurt" looks as well.
   */
  flinches?: true | ((flung: Flung) => Pose)
  /**
   * What it does for a moment as a blow hits it: added to the pose, and there at once,
   * while the blow still stops the game. Whatever of it has a look named "hurt" wears that
   * meanwhile, and as it falls.
   */
  winces?: (flinch: Flinch) => Pose
  /** The light that it throws around it, and on the floor. */
  glow?: Glow
  /** How large that is, next to its body: less than 1 for a large one, which has no need of all. */
  spills?: number
  /** What it does now beside its attacks, for the names of its poses and looks. */
  acts?: (foe: Foe) => string
  /** Its parts lie about for longer than those of others. */
  scatters?: number
  /** It falls apart into these colors. */
  splinters: readonly string[]
  /** What a champion has on its head, and is thrown up as it falls. */
  crown?: Glass
}>

/** The name by which a pose moves all of a foe. */
export const ALL = "all"

export const picturesIn = (parts: readonly FoePart[]): Glass[] =>
  parts.flatMap(({ glass, looks = {} }) => [
    ...(glass ? [glass] : []),
    ...Object.values(looks),
  ])

/** All that has a glow of its own around it. */
export const glowingOf = ({ parts }: FoeGlass): Glass[] =>
  picturesIn(
    Object.values(parts).filter(({ bends, isInner }) => !bends && !isInner),
  )

/** All that has to be painted before a foe is seen. */
export const picturesOf = ({ parts }: FoeGlass): Glass[] =>
  picturesIn(Object.values(parts))
