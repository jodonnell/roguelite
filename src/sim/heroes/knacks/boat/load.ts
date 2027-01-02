import { type Body, createBody } from "@/src/sim/body"
import { foeWith } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"

/** What comes up out of the moat, in turns. */
export const MOAT = ["pike", "boot", "helmet"] as const
export type MoatName = (typeof MOAT)[number]

/** How something flies that is thrown off the boat, and what it does there. */
type Flight = Readonly<{
  vx: number
  vy: number
  gravity: number
  /** What it takes from each that it meets, as a part of a blow. */
  damage: number
  /** So far around it, all are hit where it comes down. */
  around: number
  /** It flies on through foes. */
  pierces?: boolean
  /** Neither a guard nor a ward stops it. */
  breaks?: boolean
  /** So often it jumps on at most, off a foe or the floor: once for each thing under it. */
  hops?: number
  /** It eats what flies at the angler. */
  eats?: boolean
  /** On top of the boat it takes one hit of this kind, and stays. */
  holds?: "shot" | "blow"
}>

/** How a foe flies that is thrown, or one of the things out of the moat. */
export const FLIGHTS: Readonly<Record<"foe" | MoatName, Flight>> = {
  foe: { vx: 25, vy: -6, gravity: 1.1, damage: 5.2, around: 60 },
  // Straight ahead, through all of them, and it eats what they have thrown.
  pike: {
    vx: 30,
    vy: -2,
    gravity: 0.3,
    damage: 3.5,
    around: 20,
    pierces: true,
    eats: true,
    holds: "shot",
  },
  // It kicks one, and then the next. One who is broad gets all three kicks.
  boot: { vx: 19, vy: -7, gravity: 1, damage: 2.6, around: 30, hops: 2 },
  // It is full of mud, and no guard stops it.
  helmet: {
    vx: 17,
    vy: -10,
    gravity: 1.2,
    damage: 3.9,
    around: 95,
    breaks: true,
    holds: "blow",
  },
}

const SIZES: Readonly<
  Record<MoatName, Readonly<{ width: number; height: number }>>
> = {
  pike: { width: 70, height: 34 },
  boot: { width: 46, height: 44 },
  helmet: { width: 50, height: 46 },
}

/** For so long it is seen to snap at somebody. */
export const SNAP_STEPS = 12

/** Something on the boat: a foe, by its number, or a thing with a body of its own. */
export type Load = {
  /** For how long it has been up there. */
  steps: number
  /** It has taken a hit and stayed, which it does only once. */
  isSpent?: boolean
  /** It snaps this way just now, with a bosun's whistle. */
  snap?: { left: number; x: number; y: number; far: number }
} & ({ look: "foe"; foe: number } | { look: MoatName; body: Body })

/** The same, once it flies through the room. */
export type Toss = Load & {
  vx: number
  vy: number
  /** How often it still jumps on. */
  hops: number
  /** What it has hit on its way, by number. */
  struck: number[]
  /** For how long it had been on the boat. */
  aboard: number
  /** How much was on the boat with it, itself as well. Without that it wasn't thrown. */
  heft?: number
  /** It was hit on the boat, and flies at who did that. */
  isAnswer?: boolean
  /** It is on its way back since so many steps, from there. */
  home?: { steps: number; x: number; y: number }
}

/** What there is of it in the room, or nothing if that foe has fallen. */
export const bodyOf = (run: Run, load: Load): Body | undefined =>
  load.look === "foe" ? foeWith(run, load.foe) : load.body

/** Something out of the moat, that comes up through the floor here. */
export const fishUp = (look: MoatName, x: number, y: number): Load => {
  const { width, height } = SIZES[look]
  return { look, steps: 0, body: createBody(x, y + height, width, height) }
}
