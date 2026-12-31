import type { Direction } from "./body"
import type { FindName } from "./finds"
import type { FoeName } from "./foes"
import type { FurnitureName } from "./furniture"
import type { PropName } from "./props"
import type { SecretName } from "./secrets/names"
import type { ShotLook } from "./shots"

/**
 * What happened in a step, for whoever shows it. Of the rules, only the finds read
 * these: see `finds/stepFinds.ts`.
 */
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
          | "honk"
          | "moth"
          | "ring"
          | "wardBroke"
          /** Two that fight together fall out with each other. */
          | "quarrel"
          /** A bellows pumps, and a pipe sounds. */
          | "pump"
          | "room"
          /** The helm rings back at whoever hit it. */
          | "helm"
          /** The hero has stood still long enough for a harder blow. */
          | "calm"
          | "seam"
          /** A bundle of finds comes out of a chest. */
          | "bundle"
          /** Its cards are shown, or those of the seller. */
          | "cards"
          | "browse"
          | "tooDear"
          /** The seller opens her umbrella. */
          | "umbrella"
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
    /** Fireflies get out by themselves. */
    | { type: "stray" }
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
    /** The hero gets up again where it would have fallen, with this much health. */
    | { type: "hatch"; value: number }
    /** A foe was hit from behind, and this much gold falls out of its pocket. */
    | { type: "pocket"; value: number }
    | { type: "burst"; shot: ShotLook }
    /** A leaf, this many cells long, begins to give way, or is gone. */
    | { type: "rustle" | "tear"; length: number }
    | { type: "dash"; direction: Direction }
    /** What a piece of furniture did, in a word of its own. */
    | { type: "furniture"; piece: FurnitureName; id: number; what: string }
    /**
     * A secret opens, a pane of the great window was found, it was found before, or the
     * window is whole. Then the family comes, and strikes.
     */
    | {
        type: "secret"
        what: "opens" | "pane" | "again" | "whole" | "family" | "strikes"
        secret: SecretName | null
        /** Which of the two panes of its chapter it is, from 0. */
        pane: number
      }
    /** A find does something here, as far as this. */
    | { type: "find"; find: FindName; reach: number }
    /** A card was taken. */
    | { type: "gained"; find: FindName }
    /** Something of a find takes a little health, and doesn't stop the foe. */
    | { type: "nip"; foe: number; damage: number }
  )
>
