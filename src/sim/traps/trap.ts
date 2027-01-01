import type { Box, Direction } from "@/src/sim/body"
import { CELL, type Cell } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import type { TrapName } from "./index"

/*
 * Something that the castle itself does to whoever is in a room. Only the hero sets
 * one off, but it hurts foes too, and more: a good player has it do the work.
 */

/** The cells that a trap has for itself. It never hurts outside of them. */
export type TrapPlan = Readonly<{
  kind: TrapName
  column: number
  row: number
  columns: number
  rows: number
  /** It begins so many steps later than the others. */
  wait?: number
  /** Which way it goes first, or on which side its lever is. */
  way?: Direction
  /** The cell of something that belongs to it and stands elsewhere: a tap, a bell. */
  far?: readonly [column: number, row: number]
  /** The cells of what lies loose, for those that throw such things about. */
  loose?: readonly (readonly [column: number, row: number])[]
  /** The cell of a prize in the air, for whoever has it carry them there. */
  prize?: readonly [column: number, row: number]
  /** It sleeps until somebody takes the trove of the room. */
  isDare?: boolean
}>

/**
 * As with foes, it hurts only in a "strike", and there is always a "windup" before
 * that, which is seen and heard.
 */
type TrapMood = "idle" | "windup" | "strike" | "rest"

export type Trap = {
  kind: TrapName
  /** Its own number in its room. */
  id: number
  plan: TrapPlan
  box: Box
  mood: TrapMood
  moodSteps: number
  /** How far its moving part is, now and a step ago. Each kind says what it means. */
  at: number
  wasAt: number
  way: Direction
  /** Where it aims, for those that aim at something. */
  goal: number
  /** For how many steps, or how many times, something was so. */
  count: number
  /** What it has asked for, for those that ask. */
  order: number[]
  /** It has given away what it had, and does so only once. */
  isSpent: boolean
  isAsleep: boolean
  /** For how many steps a dare has gone on. */
  awakeSteps: number
  /** The foes that this strike has hit already. */
  struck: number[]
  /** It has hurt the hero in this strike, and does so only once. */
  hasCaught: boolean
}

/** Who is hurt there. */
type Harm = Box & Readonly<{ spares?: "hero" | "foes" }>

export type TrapKind = Readonly<{
  name: string
  /** What it takes from a hero, and from a foe. */
  damage: number
  foeDamage: number
  /** For how many steps it warns, if nobody brings it on with a blow. */
  windup: number
  /** A strike that goes on hurts the same foe again after so many steps. */
  again?: number
  /** How fast it throws foes up, if it does more than push them. */
  tosses?: number
  /** Decides what it does in a step. */
  act: (trap: Trap, run: Run) => void
  /** Where it hurts. It is only asked in a strike. */
  harms: (trap: Trap) => readonly Harm[]
  /** It wears a hero down, but never takes the last of its health. */
  isMerciful?: boolean
  /** What it does with a hero that is in what `harms` tells, hurt or not. */
  onCatch?: (trap: Trap, run: Run, harm: number) => void
  /** What a weapon can hit, and what comes of it: whether it felt like a blow. */
  handles?: (trap: Trap) => readonly Box[]
  onBlow?: (trap: Trap, run: Run, blow: Blow) => boolean
  /** The cells it makes and takes away, as they are now. */
  lay?: (trap: Trap, grid: Cell[][]) => void
  /** All the ways it can leave the cells of a room, with "spikes" where it hurts. */
  states?: (trap: Trap) => readonly ((grid: Cell[][]) => void)[]
}>

type Blow = Readonly<{
  /** Which of its handles was hit. */
  handle: number
  direction: Direction
  isPlunge: boolean
}>

/** So many bells has a choir, and so many parts its riddle. */
export const BELLS = 4

/** What a trap does, for whoever shows it. */
export type TrapAct =
  | TrapMood
  | "blow"
  | "right"
  /** What falls has come down. */
  | "lands"
  | "solved"
  | "woke"
  | "prize"
  /** It has counted something, and shows how much is left. */
  | "tick"
  /** It has done away with something that was there to be had. */
  | "lost"

export const boxOfPlan = ({ column, row, columns, rows }: TrapPlan): Box => ({
  left: column * CELL,
  right: (column + columns) * CELL,
  top: row * CELL,
  bottom: (row + rows) * CELL,
})

export const middleOf = ({ left, right }: Pick<Box, "left" | "right">) =>
  (left + right) / 2

export const around = (
  x: number,
  y: number,
  half: number,
  high = half,
): Box => ({ left: x - half, right: x + half, top: y - high, bottom: y + high })

/** The middle of what belongs to it and stands elsewhere. */
export const farOf = ({ plan: { far }, box }: Trap) =>
  far
    ? { x: (far[0] + 0.5) * CELL, y: (far[1] + 0.5) * CELL }
    : { x: middleOf(box), y: box.top }

export const tell = (
  { kind, box }: Trap,
  { events }: Run,
  act: TrapAct,
  { x, y } = { x: middleOf(box), y: (box.top + box.bottom) / 2 },
) => events.push({ type: "trap", trap: kind, act, x, y })

/** Begins the next part of what it does. */
export const turnTo = (
  trap: Trap,
  run: Run,
  mood: TrapMood,
  /** How much of a wind-up is over already, when a blow has brought it on. */
  from = 0,
  at?: { x: number; y: number },
) => {
  trap.mood = mood
  trap.moodSteps = from
  trap.struck = []
  trap.hasCaught = false
  tell(trap, run, mood, at)
}

export const isInside = ({ hero }: Run, { left, right, top, bottom }: Box) =>
  hero.x > left && hero.x < right && hero.y > top && hero.y <= bottom + 1
