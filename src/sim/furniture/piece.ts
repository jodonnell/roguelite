import type { Box, Direction } from "@/src/sim/body"
import { clamp } from "@/src/sim/between"
import type { Book } from "@/src/sim/record"
import type { Tall } from "@/src/sim/foes/tallboyarBody"
import type { Run } from "@/src/sim/state"
import type { FurnitureName } from "./index"

/** One thing that stands or hangs in a room, and does something. */
export type Piece = {
  kind: FurnitureName
  id: number
  /** Where its mark is in the picture: the middle of the foot of that cell. */
  homeX: number
  homeY: number
  /** How many marks touch to make it. */
  length: number
  /** The foes that it has hit since it was set off, for what hits each once. */
  met: number[]
  x: number
  y: number
  /** How far it is turned, in radians. */
  turn: number
  vx: number
  vy: number
  /** How fast it turns. */
  spin: number
  /** Where it was a step ago, so that it can be drawn between steps. */
  wasX: number
  wasY: number
  wasTurn: number
  /** What it is doing, in a word of its own. "" at first. */
  state: string
  /** For how many steps it has done so. */
  steps: number
  /** How often it was struck since it began that. */
  hits: number
  /** What the great record keeps of a fight. It is never changed in place. */
  book?: Book
  /** What the Tallboyar is like, as far as one can stand on him. Never changed in place. */
  tall?: Tall
  /** For how many more steps it trembles from a blow at it, or right beside it. */
  trembles: number
}

/** A top that holds the hero, and takes it along where it goes. */
export type Ledge = Readonly<{ left: number; right: number; y: number }>

/** Cells of a room, up to `to`, without that one. */
export type Stones = readonly Readonly<{
  row: number
  from: number
  to: number
}>[]

/** One kind of furniture. All that it may do can be left out. */
export type FurnitureKind = Readonly<{
  /** What it does in each step while the hero is in the room. */
  step?: (piece: Piece, run: Run) => void
  /** Where a blow reaches it. Without this none does. */
  boxes?: (piece: Piece, run: Run) => readonly Box[]
  /**
   * The part that is to be struck or jumped on, for as long as that does something. It
   * glints there. Without this, it is all of its boxes.
   */
  asks?: (piece: Piece, run: Run) => readonly Box[]
  /** What a blow does to it. A plunge bounces off whatever is struck. */
  struck?: (
    piece: Piece,
    run: Run,
    direction: Direction,
    /** Which of its boxes it was, from 0. */
    which: number,
  ) => void
  /** What it does when the hero comes down on a ledge of it, and how fast. */
  landed?: (piece: Piece, run: Run, speed: number, which: number) => void
  /**
   * What the hero can stand on. There have to be as many at all times. One that isn't
   * there now is `NOWHERE`.
   */
  ledges?: (piece: Piece, run: Run) => readonly Ledge[]
  /** Stone of the room that it can take away. It draws that stone itself. */
  stones?: (piece: Piece) => Stones
}>

/** A ledge that nobody can stand on. */
export const NOWHERE: Ledge = { left: 0, right: 0, y: -1e6 }

/** What `asks` is of a piece that never glints, as it keeps a secret. */
export const KEEPS_QUIET = (): readonly Box[] => []

/** Whether the hero stands on a ledge now. */
export const isOn = ({ hero }: Run, { left, right, y }: Ledge) =>
  hero.isGrounded &&
  Math.abs(hero.y - y) < 1 &&
  hero.x + hero.width / 2 > left &&
  hero.x - hero.width / 2 < right

export const createPiece = (
  kind: FurnitureName,
  id: number,
  x: number,
  y: number,
  length = 1,
): Piece => ({
  kind,
  id,
  homeX: x,
  homeY: y,
  length,
  met: [],
  x,
  y,
  turn: 0,
  vx: 0,
  vy: 0,
  spin: 0,
  wasX: x,
  wasY: y,
  wasTurn: 0,
  state: "",
  steps: 0,
  hits: 0,
  trembles: 0,
})

/** Turns it on by so much, where `turn` is a part of the whole way: from 0 to 1. */
export const turnBy = (piece: Piece, by: number) => {
  piece.turn = clamp(piece.turn + by, 0, 1)
}

export const setState = (piece: Piece, state: string) => {
  piece.state = state
  piece.steps = 0
  piece.hits = 0
}

/** Draws it where it is, and not on its way there. */
export const holdPiece = (piece: Piece) => {
  piece.wasX = piece.x
  piece.wasY = piece.y
  piece.wasTurn = piece.turn
}

/** Says what it did just now, in a word, to whoever shows it or lets it be heard. */
export const tell = (
  run: Run,
  { kind, id, x, y }: Piece,
  what: string,
  at: Readonly<{ x: number; y: number }> = { x, y },
) =>
  run.events.push({
    type: "furniture",
    x: at.x,
    y: at.y,
    piece: kind,
    id,
    what,
  })
