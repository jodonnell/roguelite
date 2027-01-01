import type { Box } from "@/src/sim/body"
import type { FoeName } from "@/src/sim/foes"
import type { FurnitureName } from "@/src/sim/furniture"
import { createPiece, type Piece, setState } from "@/src/sim/furniture/piece"
import type { Keeper } from "@/src/sim/random"
import { isWon, nextIdIn } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"
import { ODDMENT_NAMES, type OddmentName, type SecretName } from "./names"

/** A walled-up door, and where one gets to by it. */
type HiddenWay = Readonly<{
  door: number
  to: number
  by: number
  /** The number of the piece that shows it on the other side. */
  mate: number
}>

/** A secret as it is in one castle. */
export type Laid = {
  kind: SecretName | OddmentName
  /** The room where it is solved. */
  room: number
  /** The pieces that one does something with, by number. Their order may matter. */
  parts: number[]
  /** What tells of it in another room, if anything does. */
  sign: Readonly<{ room: number; piece: number }> | null
  /** The piece that gives a pane once it is solved, or -1 if none does. */
  keepsake: number
  /** The room where that is: a way that was walled up keeps it at its other end. */
  keptIn: number
  /** Which of its parts is the right one, or what shape its key has. */
  answer: number
  /** Whom its bell is for. */
  foe: FoeName | null
  way: HiddenWay | null
  /** The step in which something was last done with it. */
  touchedAt: number
  isSolved: boolean
}

/** All that a run knows of secrets. */
export type Secrets = {
  laid: Laid[]
  /** The secret whose key flies along with the hero, by its place in the list. */
  key: number | null
  /** For how many steps the guild has been here, if it came. */
  ringers: number | null
}

/** What a kind of secret gets to lay itself out with. */
export type Site = Readonly<{
  run: Run
  keeper: Keeper
  /** The rooms that have no secret yet, in any order. Never that of the boss. */
  rooms: readonly number[]
}>

/**
 * One kind of secret. Its parts are furniture, and what these do is in their own
 * files. This only says where they go.
 */
export type SecretKind = Readonly<{
  /** By what one notices it, and what is to be done, in plain words. */
  sign: string
  answer: string
  /** Puts it into the castle if there is a place for it. */
  lay: (site: Site) => Laid | null
}>

export const NO_SECRETS: Secrets = { laid: [], key: null, ringers: null }

type Spot = Readonly<{ x: number; y: number }>

/** Puts a piece into a room, and tells its number. */
export const put = (
  { run }: Pick<Site, "run">,
  room: number,
  kind: FurnitureName,
  { x, y }: Spot,
  more: Partial<Pick<Piece, "length" | "vx" | "spin">> = {},
): number => {
  const id = nextIdIn(run.rooms[room])
  run.rooms[room].pieces.push({ ...createPiece(kind, id, x, y), ...more })
  return id
}

/** A secret that is laid with these, and nothing else that is special about it. */
export const laidWith = (
  parts: Pick<Laid, "kind" | "room" | "parts" | "keepsake"> & Partial<Laid>,
): Laid => ({
  sign: null,
  keptIn: parts.room,
  answer: 0,
  foe: null,
  way: null,
  touchedAt: -1000,
  isSolved: false,
  ...parts,
})

/** The secret that a piece of the room belongs to. */
export const secretOf = (
  { secrets: { laid }, at }: Run,
  { id }: Pick<Piece, "id">,
): Laid | undefined =>
  laid.find(
    ({ room, parts, keptIn, keepsake, sign }) =>
      (room === at && parts.includes(id)) ||
      (keptIn === at && keepsake === id) ||
      (sign?.room === at && sign.piece === id),
  )

export const pieceIn = (
  run: Run,
  room: number,
  id: number,
): Piece | undefined => run.rooms[room].pieces.find((piece) => piece.id === id)

/** Its parts, in their order. */
export const partsOf = (run: Run, { room, parts }: Laid): Piece[] =>
  parts.flatMap((id) => pieceIn(run, room, id) ?? [])

/** Whether it is a small one, which keeps no pane. */
export const isOddment = (kind: Laid["kind"]): kind is OddmentName =>
  (ODDMENT_NAMES as readonly string[]).includes(kind)

/** It is found out: the pane that it kept comes out. */
export const solve = (run: Run, laid: Laid) => {
  if (laid.isSolved) return
  laid.isSolved = true
  const keepsake = pieceIn(run, laid.keptIn, laid.keepsake)
  if (!keepsake || isOddment(laid.kind)) return
  setState(keepsake, "comes")
  const { x, y } = laid.keptIn === laid.room ? keepsake : run.hero
  run.events.push({
    type: "secret",
    what: "opens",
    secret: laid.kind,
    pane: 0,
    x,
    y,
  })
}

/** Whether nothing keeps the hero from thinking about something else. */
export const isPeaceful = ({ rooms, at }: Run) => isWon(rooms[at])

/** What of a piece is this far around the middle of its foot. */
export const boxAround = (
  { x, y }: Spot,
  aside: number,
  up: number,
  down = 0,
): Box => ({
  left: x - aside,
  right: x + aside,
  top: y - up,
  bottom: y + down,
})

/** Where a pane comes out over something, for whoever stands before it. */
export const over = ({ x, y }: Spot): Spot => ({ x, y: y - 88 })
