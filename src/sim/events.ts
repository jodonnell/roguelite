import type { Direction } from "./body"
import type { FoeName } from "./foes"
import type { HeroName } from "./heroes"
import type { PropName } from "./props"
import type { ShotLook } from "./shots"

/** What happened in a step, for whoever shows it. The rules never read these. */
export type GameEvent = Readonly<
  { x: number; y: number } & (
    | {
        type:
          | "jump"
          | "airJump"
          | "land"
          | "slam"
          | "bounce"
          | "thud"
          | "hiccup"
          | "moth"
          | "ring"
          | "wardBroke"
          | "room"
          | "whistle"
          | "doorSet"
      }
    | { type: "cast" }
    | { type: "swing"; direction: Direction }
    /** Somebody comes out of a door, this many turns of its key later. */
    | { type: "doorBurst"; reach: number; turns: number }
    /** A blow that did nothing. */
    | { type: "clang"; direction: Direction }
    | { type: "foeHit"; foe: number; damage: number; direction: Direction }
    /** A bee's, which stops nobody. */
    | { type: "sting"; foe: number; damage: number }
    | { type: "foeFell"; kind: FoeName; direction: Direction }
    | { type: "heroHurt"; damage: number }
    | { type: "propHit"; prop: PropName; isBroken: boolean }
    | { type: "coin" | "cake" | "fine"; value: number }
    | { type: "burst"; shot: ShotLook }
    /** A leaf, this many cells long, begins to give way, or is gone. */
    | { type: "rustle" | "tear"; length: number }
    | { type: "dash"; direction: Direction }
    /** Something that only this hero's knack does. Its `force` is from 0 to 1. */
    | { type: "knack"; hero: HeroName; what: string; force: number }
  )
>
