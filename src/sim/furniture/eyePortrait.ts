import { stagger } from "@/src/sim/furniture/fight"
import { spillGold } from "@/src/sim/loot"
import { isWon } from "@/src/sim/room"
import { boxAround } from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import {
  type FurnitureKind,
  KEEPS_QUIET,
  type Piece,
  setState,
  tell,
} from "./piece"

/** The back of a portrait, and how high over the floor its eyes are. */
export const PORTRAIT = { width: 200, height: 250, eyes: 118 }
/** What a poke in the eye leaves a foe of its health. */
const LEFT = 0.5
/** They are still busy with it when the hero comes, if that takes no longer. */
const DAZED_STEPS = 6 * 60
/** What somebody has hidden behind one with nobody before it. */
const GOLD = 8

/** The nearest rooms that somebody still holds, but not the last one. */
const staresOf = ({ castle, rooms }: Run): number[] =>
  castle.rooms
    .map(({ away }, room) => ({ away, room }))
    .filter(({ room }) => room !== castle.boss && room !== castle.lodger)
    .filter(({ room }) => !isWon(rooms[room]) && rooms[room].foes.length > 0)
    .sort((a, b) => a.away - b.away)
    .map(({ room }) => room)

/** The room that is before this portrait, if anybody is there. */
export const roomBefore = (piece: Piece, run: Run): number | undefined => {
  const all = run.rooms[run.at].pieces.filter(({ kind }) => kind === piece.kind)
  return run.hidden.stares?.[all.indexOf(piece)]
}

const poke = (piece: Piece, run: Run) => {
  if (piece.state !== "") return
  const at = { x: piece.x, y: piece.y - PORTRAIT.eyes }
  const room = roomBefore(piece, run)
  setState(piece, "poked")
  if (room === undefined) {
    spillGold(run, GOLD, at.x, at.y)
    tell(run, piece, "nobody", at)
    return
  }
  for (const foe of run.rooms[room].foes) {
    foe.health = Math.max(1, Math.ceil(foe.health * LEFT))
    stagger(foe, 0, DAZED_STEPS)
  }
  tell(run, piece, "pokes", at)
}

/**
 * The back of a portrait whose eyes are holes. Somewhere in the castle, foes stand before
 * it and wonder why it looks at them. A blow goes right through.
 */
export const eyePortrait: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: (piece) => [boxAround(piece, PORTRAIT.width / 2, PORTRAIT.height)],
  struck: poke,
  step(_, run) {
    run.hidden.stares ??= staresOf(run)
  },
}
