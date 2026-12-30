import type { Direction } from "./body"
import type { FoeName } from "./foes"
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
      }
    | { type: "cast" }
    | { type: "swing"; direction: Direction }
    /** A blow that did nothing. */
    | { type: "clang"; direction: Direction }
    | { type: "foeHit"; foe: number; damage: number; direction: Direction }
    | { type: "foeFell"; kind: FoeName; direction: Direction }
    | { type: "heroHurt"; damage: number }
    | { type: "propHit"; prop: PropName; isBroken: boolean }
    | { type: "coin" | "cake" | "fine"; value: number }
    | { type: "burst"; shot: ShotLook }
    | { type: "dash"; direction: Direction }
  )
>
