import type { Direction } from "@/src/sim/body"
import { giveWards, weakenLords } from "@/src/sim/folk/boons"
import type { FoeName } from "@/src/sim/foes"
import { CELL, isStoneAt } from "@/src/sim/grid"
import { answerHigh } from "@/src/sim/secrets/high/lore"
import { boxAround, isPeaceful } from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import {
  type FurnitureKind,
  KEEPS_QUIET,
  type Piece,
  setState,
  tell,
} from "./piece"

/** Where it ends the sentence, from the middle of the page, and how large it is. */
export const STOP = { aside: 112, up: 112, round: 17 }
/** It never rolls farther from the middle of the page than this. */
const ROLLS_TO = 4.3 * CELL
/** It takes so long to write on. It is back long before that, if nobody minds. */
export const WRITES_FOR = 280
const KICKED = { x: 11, y: -8 }
const GRAVITY = 0.7
const ROLLS_ON = 0.965
const CREEPS = 1.7
/** It bumps into boots, and is thrown back by this. */
const BUMPED = 3.4
const BOOT = 24
const ONE_BLOW = 10
/** What is left of the health of those who were written about. */
const WEAK = 0.5
const WEAK_LORD = 0.85

const homeOf = ({ homeX, homeY }: Piece) => ({
  x: homeX + STOP.aside,
  y: homeY - STOP.up,
})

/** Now that somebody has told how it went, it won't go like that again. */
const learnFrom = (run: Run, kind: FoeName | null): boolean => {
  if (!kind) return false
  const ahead = run.rooms.flatMap(({ foes }) =>
    foes.filter((foe) => foe.kind === kind),
  )
  if (kindOf(kind).isBoss) {
    if (ahead.length > 0) weakenLords(run, WEAK_LORD)
  } else {
    for (const foe of ahead) foe.health = Math.ceil(foe.health * WEAK)
  }
  return ahead.length > 0
}

const goOn = (piece: Piece, run: Run) => {
  setState(piece, "open")
  const by = run.left?.last?.felledBy
  const kind = by?.type === "foe" ? by.kind : null
  piece.length = learnFrom(run, kind) ? 1 : 0
  if (piece.length === 0) giveWards(run, 2)
  answerHigh(run, piece, { x: piece.homeX, y: piece.homeY - 200 })
}

/** Rolls it on, and off whatever is in its way. */
const roll = (piece: Piece, run: Run) => {
  const { grid } = run.rooms[run.at]
  const floor = piece.homeY - STOP.round
  piece.vy += GRAVITY
  piece.y += piece.vy
  if (piece.y >= floor) {
    piece.y = floor
    piece.vy = piece.vy > 3 ? -piece.vy * 0.4 : 0
    piece.vx *= ROLLS_ON
  }
  const to = piece.x + piece.vx
  const ahead = to + Math.sign(piece.vx) * STOP.round
  const isOut = Math.abs(to - piece.homeX) > ROLLS_TO
  if (isOut || isStoneAt(grid, ahead, piece.y)) piece.vx *= -0.25
  else piece.x = to
  piece.turn += piece.vx / STOP.round
}

/** Whether somebody stands in its way, and it isn't through yet. */
const isBarred = ({ x, y }: Piece, { hero }: Run, way: number) => {
  const away = (hero.x - x) * way
  const reach = hero.width / 2 + BOOT
  return Math.abs(hero.y - y) < CELL && away > -hero.width / 2 && away < reach
}

/**
 * The full stop after the last thing that is told of the ringer before. `spin` is how much
 * has been written since it was knocked off, in steps.
 */
export const fullStop: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: (piece) => {
    if (piece.state === "open") return []
    const { x, y } = piece.state === "" ? homeOf(piece) : piece
    return [boxAround({ x, y }, STOP.round + 6, STOP.round + 6, STOP.round + 6)]
  },
  struck(piece, run, direction: Direction) {
    if (piece.state === "rolls" && piece.steps < ONE_BLOW) return
    if (!isPeaceful(run)) {
      tell(run, piece, "rattles")
      return
    }
    if (piece.state === "") Object.assign(piece, homeOf(piece), { spin: 0 })
    setState(piece, "rolls")
    Object.assign(piece, { vx: direction * KICKED.x, vy: KICKED.y })
    tell(run, piece, "rolls")
  },
  step(piece, run) {
    if (piece.state === "") {
      Object.assign(piece, homeOf(piece), { vx: 0, vy: 0, turn: 0 })
      return
    }
    if (piece.state === "open") {
      roll(piece, run)
      return
    }
    piece.spin += 1
    if (piece.spin >= WRITES_FOR) {
      goOn(piece, run)
      return
    }
    roll(piece, run)
    if (piece.state === "rolls") {
      if (Math.abs(piece.vx) < CREEPS && piece.vy === 0)
        setState(piece, "returns")
      return
    }
    const away = homeOf(piece).x - piece.x
    const way = Math.sign(away)
    if (Math.abs(away) <= CREEPS * 2 && !isBarred(piece, run, way)) {
      setState(piece, "")
      Object.assign(piece, homeOf(piece), { vx: 0, vy: 0, turn: 0, spin: 0 })
      tell(run, piece, "stops")
      return
    }
    if (isBarred(piece, run, way)) {
      piece.vx = -way * BUMPED
      piece.vy = -2
      tell(run, piece, "bumps")
    } else if (piece.vx * way < CREEPS) piece.vx += way * 0.16
    else piece.vx = way * CREEPS
  },
}
