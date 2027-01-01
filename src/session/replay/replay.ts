import type { Input } from "@/src/sim/input"
import type { DebugChoice } from "@/src/session/debug"
import type { Help } from "@/src/sim/help"

/*
 * A run as it is written down: what it began with, and what was held in each step. As
 * the rules are pure, it can be played again from that, step by step. There is nothing in
 * it about the browser or about who played.
 */

/** Something from outside that changed before a step, beside the keys. */
type Change = Readonly<{
  /** How easy it was made in the settings. */
  help?: Help
  /** What was held as it began, which does nothing until it is pressed again. */
  held?: Input
  /** The card, or the answer, that a mouse has pointed at. */
  card?: number
  answer?: number
}>

/** One page between two runs, in the order in which they were seen. */
export type PageNote = Readonly<{
  page: string
  /** For how many steps it was seen. */
  steps: number
  /** What was chosen on it as it was left. */
  chose?: string
  /** What was bought or made on it, or changed otherwise. */
  bought?: readonly string[]
  /** The gold of the family before and after it, if it isn't the same. */
  gold?: readonly [before: number, after: number]
  /** How often something could not be had. */
  refused?: number
}>

export type Replay = Readonly<{
  /** How it is written. */
  form: typeof FORM
  /** When it began, in milliseconds. No two runs began at the same time. */
  at: number
  /** The commit of the game that it was played with. */
  version: string
  /** The day, if it was the castle of a day. */
  day?: string
  /** What was chosen for it, if it was a debug run: those tell nothing of habits. */
  debug?: DebugChoice
  /**
   * What was given to `startRun`, as `toPlain` makes it. Or the whole run as it was, if it
   * goes on from one that was kept: then as `writeDown` makes it, as a run has things that
   * are in several places at once.
   */
  start: Readonly<{ options: unknown } | { run: string }>
  /** What the bits of each step stand for. */
  keys: readonly string[]
  /** The steps, as `pack.ts` writes them, and how many there are. */
  tape: string
  length: number
  changes: readonly (readonly [step: number, change: Change])[]
  /** The checksums after each so many steps, and the one after the last. */
  sumEvery: number
  sums: readonly string[]
  lastSum: string
  /** Before which step it was paused, and for how many steps of the clock. */
  pauses: readonly (readonly [step: number, steps: number])[]
  /** The pages that led to it, and those that were seen after it. */
  before: readonly PageNote[]
  after: readonly PageNote[]
  /** How far it has come, for whoever can't play it again. */
  result: Readonly<{
    /** If it is null, it was broken off. */
    ending: "fallen" | "won" | "home" | null
    hero: string
    quirk: string
    part: number
    rooms: number
    gold: number
    felledBy: string | null
  }>
}>

/** Goes up by one whenever older files can't be read any more. */
export const FORM = 1

/** All that is handed over at once. */
export type ReplayFile = Readonly<{
  form: typeof FORM
  runs: readonly Replay[]
}>
