import type { Direction } from "./body"
import type { FoeName } from "./foes"
import type { FurnitureName } from "./furniture"
import type { PropName } from "./props"
import type { ShotLook } from "./shots"
import type { TrapName } from "./traps"
import type { TrapAct } from "./traps/trap"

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
          | "crack"
          | "thud"
          | "hiccup"
          | "moth"
          | "ring"
          | "wardBroke"
          /** Two that fight together fall out with each other. */
          | "quarrel"
          /** A bellows pumps, and a pipe sounds. */
          | "pump"
          | "room"
          /** A blow that is held back is as strong now as it gets. */
          | "charged"
          /** And now it comes down, and rings. */
          | "toll"
          /** What was thrown is in the hand again. */
          | "catch"
          /** The ladle is full. */
          | "scoop"
          /** A weapon is there to be taken, or was taken. */
          | "found"
          | "take"
      }
    | { type: "cast" }
    | { type: "swing"; direction: Direction }
    /** Soup flies out of the ladle. */
    | { type: "serve"; direction: Direction }
    /** A blow that did nothing. */
    | { type: "clang"; direction: Direction }
    | { type: "foeHit"; foe: number; damage: number; direction: Direction }
    | { type: "foeFell"; kind: FoeName; direction: Direction }
    | { type: "heroHurt"; damage: number }
    | { type: "propHit"; prop: PropName; isBroken: boolean }
    | { type: "coin" | "cake" | "fine"; value: number }
    | { type: "burst"; shot: ShotLook }
    /** A leaf, this many cells long, begins to give way, or is gone. */
    | { type: "rustle" | "tear"; length: number }
    | { type: "dash"; direction: Direction }
    /** What a piece of furniture did, in a word of its own. */
    | { type: "furniture"; piece: FurnitureName; id: number; what: string }
    | { type: "trap"; trap: TrapName; act: TrapAct }
  )
>
