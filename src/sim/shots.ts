import { type Body, createBody } from "./body"
import type { Feller } from "./feller"
import type { HeroName } from "./heroes"
import type { Run } from "./state"

/** What a shot is drawn as. */
export type ShotLook =
  | "alarm"
  | "ball"
  | "bell"
  | "blot"
  | "boot"
  | "slipper"
  | "candle"
  | "broth"
  | "button"
  | "charm"
  | "chick"
  | "china"
  | "chip"
  | "clapper"
  | "cloche"
  | "crown"
  | "down"
  | "drop"
  | "ember"
  | "firefly"
  | "fluff"
  | "flame"
  | "florin"
  | "groan"
  | "heirloom"
  | "gust"
  | "honk"
  | "hoop"
  | "hoot"
  | "horseshoe"
  | "knell"
  | "letter"
  | "masonry"
  | "mothball"
  | "note"
  | "ounce"
  | "penny"
  | "pillow"
  | "pin"
  | "pip"
  | "plate"
  | "plumb"
  | "pudding"
  | "puddle"
  | "puff"
  | "quaver"
  | "quill"
  | "rubble"
  | "seed"
  | "shard"
  | "sheep"
  | "skittle"
  | "slate"
  | "soup"
  | "surf"
  | "spark"
  | "spoon"
  | "sprout"
  | "squeal"
  | "star"
  | "tome"
  | "tread"
  | "wave"

/** Something thrown. It flies on by itself until it hits something. */
export type Shot = Body & {
  look: ShotLook
  damage: number
  gravity: number
  /** It is the hero's, and hits foes. */
  isFriendly: boolean
  /** It turns to the nearest foe that isn't behind it. */
  seeks?: boolean
  /** How far around it, it splashes the others when it hits a foe. */
  splash?: number
  /** For how many steps it has flown. */
  age: number
  /** How many more foes it flies on to, and those that it has hit, by number. */
  helpings: number
  struck: number[]
  /** After this many steps it goes out, if it does by itself. */
  lasts?: number
  /** So often it still bounces off the floor, or a wave off a wall. */
  bounces?: number
  /** For so many steps it only hangs there, to be seen, and hurts nobody. */
  waits?: number
  /** So high it will end, if something is held over the floor there. */
  endsAt?: number
  /** What its speed aside changes by in each step. */
  drift?: number
  /** It goes on after it has hit. */
  goesOn?: boolean
  /** Whose it is, if it isn't the hero's. */
  thrower?: Feller
  /** Its hits don't hold everything still. */
  isLight?: boolean
  /** The number of the foe that it comes back to: see `ownWays.ts`. */
  by?: number
  /** The foe on the ribbon has thrown it, and it hits all: see `wild/ribbon.ts`. */
  isOfTied?: true
  /** The hero whose thing it is, if it is one: see `hunter/coins.ts`. */
  of?: HeroName
  /** How often that has hit it back. */
  rally?: number
  /** It lies there, and hurts nobody. */
  isDown?: boolean
  /** It has met a wall, and is on its way back. */
  isEcho?: boolean
  /** The floor that it falls to, and no further. */
  landsAt?: number
}

type Launch = Readonly<
  Pick<Shot, "look" | "damage" | "gravity" | "x" | "y" | "vx" | "vy"> & {
    size: number
    isFriendly?: boolean
    helpings?: number
    seeks?: boolean
    lasts?: number
    bounces?: number
    waits?: number
    splash?: number
    drift?: number
    goesOn?: boolean
    thrower?: Feller
    isLight?: boolean
    /** Whom it doesn't hit, by number. */
    struck?: number[]
    by?: number
    of?: HeroName
    landsAt?: number
    endsAt?: number
  }
>

export const launch = (
  run: Run,
  {
    size,
    x,
    y,
    isFriendly = false,
    helpings = 0,
    struck = [],
    ...rest
  }: Launch,
) => {
  run.shots.push({
    ...createBody(x, y, size, size),
    isFriendly,
    helpings,
    struck,
    age: 0,
    ...rest,
  })
}
