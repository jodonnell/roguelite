import type { Input } from "@/src/sim/input"
import type { RoomName } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"
import type { FolkName } from "./index"

/** The face that goes with what is said. */
type Mood = "plain" | "pleased" | "cross" | "sly" | "sad" | "gift"

/**
 * Something said, in two lines at most. `#last` is the first name of whoever was here
 * before, and `#ringer` that of whoever listens. Somebody can have `names` of its own.
 */
export type Line = string | Readonly<{ text: string; mood: Mood }>

/** An answer that can be given. */
export type Choice = Readonly<{
  id: string
  word: string
  /** What comes of it, in plain words and with all that it costs. */
  does: string
  /** It is seen, but can't be taken now. */
  isShut?: boolean
}>

/** What somebody says, and what one can say to the last of it. */
export type Saying = Readonly<{
  lines: readonly Line[]
  choices?: readonly Choice[]
}>

/** A change of the hero's stats that lasts until it falls. */
export type Boon = Readonly<{
  stat:
    | "health"
    | "damage"
    | "goldShare"
    | "airJumps"
    | "healthPerFoe"
    | "eggHealth"
  times?: number
  plus?: number
}>

type Chapter = Readonly<{
  /** How many deeds have to be done before it is told. */
  needs: number
  lines: readonly Line[]
}>

/** What somebody leaves to the family at the end of its tale, for good. */
type Keepsake = Readonly<{
  name: string
  /** What it does, in plain words. */
  does: string
  boon?: Boon
  /** How many blows it takes for the hero in every castle. */
  wards?: number
  /** What is left of the health of each lord. */
  lords?: number
  /** The health that each room gives when one first comes into it. */
  warmth?: number
}>

/**
 * Somebody who lives in the castle and doesn't fight. Nobody needs any of them, and
 * walking on is always the first answer and costs nothing.
 */
export type Folk = Readonly<{
  name: string
  /** What it is called once its tale is over, if that is another name. */
  endsAs?: string
  /** What it does here, in a few words. */
  trade: string
  /** Where it lives. */
  home: RoomName
  /** Its story, a chapter for each castle. The last one ends it. */
  tale: readonly Chapter[]
  keepsake: Keepsake
  /** What it says of the last ringer, by what that did here. One is "left". */
  remembers: Readonly<Record<string, Line>>
  /** And by how that ended. */
  fell: Line
  cameHome: Line
  won: Line
  /** What it says when its business is done, by turns. */
  small: readonly Line[]
  /** What it says when it is hit. Nothing else comes of that. */
  poked: string
  /** What it says at the table, once all tales are told. */
  supper: string
  /** Gets ready for its castle. */
  arrive?: (run: Run, guest: Guest) => void
  /** Comes to the point, or is null when there is nothing more to be done here. */
  offers: (run: Run, guest: Guest) => Saying | null
  /** What comes of an answer. */
  answers: (run: Run, guest: Guest, id: string) => Saying
  /** Names for its lines, by the words that stand for them. */
  names?: (run: Run) => Readonly<Record<string, string>>
  /** Whether it can't talk now, and leaves the key alone. */
  isBusy?: (guest: Guest) => boolean
  /** What it does in each step, wherever the hero is. */
  step?: (run: Run, guest: Guest) => void
}>

/** What one of the folk knows of the family. It is handed down with the gold. */
export type Memory = {
  /** To how many ringers it has talked. */
  met: number
  /** How many chapters of its tale it has told. */
  chapter: number
  /** How often somebody has done what its tale waits for. */
  deeds: number
  /** The first names of those who did, the first of them first. */
  names: string[]
  /** At how many suppers it was listened to. */
  suppers: number
  /** The last ringer that it talked to, what that did here, and how it ended. */
  last: string
  did: string
  fate: "fallen" | "won" | "home"
  /** How many castles ago that was: 0 is the last one. */
  away: number
}
export type Known = Partial<Record<FolkName, Memory>>

export type Spot = Readonly<{ x: number; y: number }>

/** One of the folk as it is in this castle. */
export type Guest = {
  name: FolkName
  room: number
  /** The middle of its feet. */
  x: number
  y: number
  wasX: number
  wasY: number
  /** What it is doing, in a word of its own, and for how many steps. */
  state: string
  steps: number
  /** All that it has to count. */
  counts: Record<string, number>
  /** Whether it has told its tale in this castle. */
  hasTold: boolean
  /** What the hero did here, in a word that it is remembered by. */
  did: string
  /** How often it was talked to after its business was done. */
  chats: number
  /** For how many steps it is still cross about a blow. */
  isPoked: number
  /** The way that the hero has gone, for whoever follows it. */
  trail: (Spot & Readonly<{ isGrounded: boolean }>)[]
}

/** What is being said now. All else stands still. */
type Talk = {
  /** Who talks: its number among the guests. */
  guest: number
  lines: readonly Exclude<Line, string>[]
  at: number
  /** What can be answered to the last line, if anything. */
  choices: readonly Choice[]
  chosen: number
  /** How often something was chosen that is shut. */
  refusals: number
  /** For how many steps this line has been there. */
  steps: number
}

/** All that a run has to remember of the folk. */
export type Company = {
  known: Known
  guests: Guest[]
  /** Those that the hero has talked to in the parts of the castle before. */
  past: Guest[]
  /** Whether anybody lives here at all, as far as this family knows. */
  isThere: boolean
  talk: Talk | null
  boons: Boon[]
  /** The stats that these have changed: other ones have to be changed again. */
  changed: Stats | null
  /** How many blows are taken for the hero. */
  wards: number
  /** The room that the hero was in a step ago, and all that it has been in. */
  at: number
  seen: number[]
  /** What was held in the last step. */
  held: Input
}
