import type { Box, Direction } from "@/src/sim/body"
import type { Run } from "@/src/sim/state"
import type { FurnitureName } from "./index"

/** One thing that stands or hangs in a room, and does something. */
export type Piece = {
  kind: FurnitureName
  id: number
  /** Where its mark is in the picture: the middle of the foot of that cell. */
  homeX: number
  homeY: number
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
}

/** A top that holds the hero, and takes it along where it goes. */
export type Ledge = Readonly<{ left: number; right: number; y: number }>

/** One kind of furniture. All that it may do can be left out. */
export type FurnitureKind = Readonly<{
  /** What it does in each step while the hero is in the room. */
  step?: (piece: Piece, run: Run) => void
  /** Where a blow reaches it. Without this none does. */
  boxes?: (piece: Piece, run: Run) => readonly Box[]
  /** What a blow does to it. A plunge bounces off whatever is struck. */
  struck?: (piece: Piece, run: Run, direction: Direction) => void
  /** What it does when the hero comes down on it. */
  landed?: (piece: Piece, run: Run) => void
  /** What the hero can stand on. There have to be as many at all times. */
  ledges?: (piece: Piece, run: Run) => readonly Ledge[]
}>

export const createPiece = (
  kind: FurnitureName,
  id: number,
  x: number,
  y: number,
): Piece => ({
  kind,
  id,
  homeX: x,
  homeY: y,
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
})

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
