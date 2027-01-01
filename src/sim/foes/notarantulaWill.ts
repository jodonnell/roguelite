import type { Box, Direction } from "@/src/sim/body"
import type { Run } from "@/src/sim/state"
import type { Foe } from "./foe"

/*
 * What the Notarantula reads out: pages with a picture of what comes, and the seal of
 * whoever gets it. One of them may be turned over, and then it is the other one's.
 */

export type ThingName = "bath" | "carpet" | "silver" | "cat" | "tea"
/** Whose face is on the seal. */
export type Heir = "hero" | "lord"

/** One page, and where it hangs. */
export type Clause = Readonly<{
  thing: ThingName
  heir: Heir
  /** Which of the places for pages it hangs at, from 0. */
  slot: number
  state: "waits" | "read" | "done"
  /** It is read together with the one before it. */
  isTied: boolean
}>

/** Something that is left to somebody, as long as it is in the hall. */
export type Thing = Readonly<{
  name: ThingName
  heir: Heir
  x: number
  y: number
  wasX: number
  wasY: number
  /**
   * It is seen where it will come, comes, lies there, was sent back, or is held dear by
   * her to whom it came.
   */
  phase: "warns" | "comes" | "lies" | "back" | "held"
  steps: number
  /** Which way it goes. */
  way: Direction
  /** Where it leaps or falls from, and to. */
  fromX: number
  fromY: number
  toX: number
  leaps: number
}>

/** It is never changed in place. */
export type Will = Readonly<{
  page: readonly Clause[]
  things: readonly Thing[]
  /** A page was turned already, and the wax of the others is dry. */
  isSpent: boolean
  /** For how many steps the pages have hung there. */
  age: number
  /** Where she wants to stand. */
  toX: number
  /** How many pages she has written since she last cracked. */
  rounds: number
  /** She has had her tea. */
  isBrisk: boolean
  /** How long she still holds on to what she was left. */
  holds: number
  /** Where the hero was when she looked up. */
  came: number
  /** For how long the hero has been too far off to be heard. */
  apart: number
  /** Something is being handed to her right now, and nothing softens that. */
  isGiven: boolean
}>

export const NOTHING: Will = {
  page: [],
  things: [],
  isSpent: false,
  age: 0,
  toX: 0,
  rounds: 0,
  isBrisk: false,
  holds: 0,
  came: 0,
  apart: 0,
  isGiven: false,
}

export const willOf = (foe: Foe): Will => foe.will ?? NOTHING
export const setWill = (foe: Foe, what: Partial<Will>) => {
  foe.will = { ...willOf(foe), ...what }
}

/** The middle of each place where a page may hang, in a hall of one screen. */
export const SLOTS = [360, 960, 1560] as const
/** So high the lower edge of a page is over the floor, and how large it is. */
export const SHEET = { over: 104, width: 176, height: 226 }

export const sheetBox = (foe: Foe, slot: number): Box => {
  const bottom = foe.homeY - SHEET.over
  return {
    left: SLOTS[slot] - SHEET.width / 2,
    right: SLOTS[slot] + SHEET.width / 2,
    top: bottom - SHEET.height,
    bottom,
  }
}

/** What she does by herself, for whoever shows it or lets it be heard. */
export const antic = (
  foe: Foe,
  run: Run,
  what: string,
  at: Readonly<{ x: number; y: number }> = {
    x: foe.x,
    y: foe.y - foe.height,
  },
) => {
  const { x, y } = at
  run.events.push({ type: "antic", foe: foe.kind, what, x, y })
}

export const notaryIn = ({ rooms, at }: Run): Foe | undefined =>
  rooms[at].foes.find(({ kind }) => kind === "notarantula")

/** Whether a blow turns this page over now. */
export const canTurn = (foe: Foe, { state }: Clause) => {
  const { isSpent } = willOf(foe)
  if (isSpent || foe.attack === "wake") return false
  return state === "waits" || (state === "read" && foe.mood === "windup")
}

const otherOf = (heir: Heir): Heir => (heir === "hero" ? "lord" : "hero")

/** Turns a page over, if that is still lawful. Tells whether it was. */
export const turnOver = (foe: Foe, run: Run, slot: number): boolean => {
  const { page, things } = willOf(foe)
  const clause = page.find((one) => one.slot === slot)
  if (!clause) return false
  const box = sheetBox(foe, slot)
  const at = { x: SLOTS[slot], y: (box.top + box.bottom) / 2 }
  if (!canTurn(foe, clause)) {
    if (clause.state === "waits") antic(foe, run, "dry", at)
    return false
  }
  const heir = otherOf(clause.heir)
  setWill(foe, {
    isSpent: true,
    page: page.map((one) => (one === clause ? { ...one, heir } : one)),
    // What she is reading just now thinks better of it.
    things: things.map((one) =>
      one.phase === "warns" &&
      one.name === clause.thing &&
      clause.state !== "waits"
        ? { ...one, heir }
        : one,
    ),
  })
  antic(foe, run, heir === "lord" ? "turns" : "takes", at)
  return true
}
