import type { Box } from "@/src/sim/body"
import { boxOf, overlaps } from "@/src/sim/body"
import {
  fallInto,
  isTangled,
  takesAWay,
} from "@/src/sim/foes/eiderdowagerFalls"
import { SCREEN_WIDTH } from "@/src/sim/grid"
import type { Shot, ShotLook } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { burst } from "@/src/sim/stepShots"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

const WIDTH = 128
export const SHEET_HEIGHT = 230
/** The line ends so far from the walls. */
const ASIDE = 210
/** Sheets on one line don't get nearer than this, from middle to middle. */
const APART = WIDTH + 12

const PUSH = 5
const BRAKING = 0.945
/** So deep her way has to go into it, or it only brushes her. */
const DEPTH = 26
/** It is gone for so long once it has torn, or has been thrown off. */
const AWAY_STEPS = 780
/** A new one comes along the line for so long, and stops nothing yet. */
export const COMES_STEPS = 40

/** A blow pulls it down, line and all, to where she flies. So long it hangs there. */
export const LOOSE_STEPS = 600
/** So much lower it hangs then, and so much of the way it goes in each step. */
const SAGS = 180
const SAGGING = 0.2

/** What a sheet stops, and how much of it each wears out. */
const WEARS: Partial<Record<ShotLook, number>> = {
  pillow: 0.25,
}

/** The line it hangs on is at its `y`. */
export const sheetBox = ({ x, y }: Piece): Box => ({
  left: x - WIDTH / 2,
  right: x + WIDTH / 2,
  top: y,
  bottom: y + SHEET_HEIGHT,
})

const isInIt = (sheet: Box, { left, right, top, bottom }: Box) =>
  overlaps(sheet, {
    left: left + DEPTH,
    right: right - DEPTH,
    top: top + DEPTH,
    bottom: bottom - DEPTH,
  })

/** `spin` is for how many steps it still hangs down there. */
export const isLoose = ({ spin }: Piece) => spin > 0

/** Hung sheets of the room but this one. */
const othersThan = (piece: Piece, run: Run) =>
  run.rooms[run.at].pieces.filter(
    (other) =>
      other !== piece &&
      other.kind === "bedsheet" &&
      (other.state === "" || other.state === "comes"),
  )

/** Slides on, as far as the line goes and the other sheet lets it. */
const slide = (piece: Piece, run: Run) => {
  piece.vx *= BRAKING
  if (Math.abs(piece.vx) < 0.05) piece.vx = 0
  let [least, most] = [ASIDE, SCREEN_WIDTH - ASIDE]
  for (const { x, id } of othersThan(piece, run)) {
    if (id < piece.id) least = Math.max(least, x + APART)
    else most = Math.min(most, x - APART)
  }
  const x = piece.x + piece.vx
  piece.x = Math.max(least, Math.min(most, x))
  if (piece.x !== x) piece.vx = 0
}

const goAway = (piece: Piece) => {
  piece.spin = 0
  setState(piece, "away")
  piece.vx = 0
}

/** `turn` is how worn it is: at 1 it tears. */
const stop = (piece: Piece, run: Run, shot: Shot) => {
  if (shot.look === "honk") {
    piece.vx = shot.vx
    return
  }
  const wear = WEARS[shot.look]
  if (!wear) return
  burst(run, shot)
  piece.turn += wear
  if (piece.turn < 1) return
  tell(run, piece, "tears", { x: piece.x, y: piece.y + SHEET_HEIGHT / 2 })
  goAway(piece)
}

/**
 * Washing on the line of the drying loft. A blow sends it along the line. It keeps
 * off what is thrown until it tears. She flies by under it, until a blow has pulled it
 * down: then she flies right into it, and it wraps her up.
 */
export const bedsheet: FurnitureKind = {
  boxes: (piece) => (piece.state === "" ? [sheetBox(piece)] : []),
  struck(piece, run, direction) {
    piece.vx = direction * PUSH
    piece.spin = LOOSE_STEPS
    tell(run, piece, "slides")
  },
  step(piece, run) {
    const her = run.rooms[run.at].foes.find(
      ({ kind }) => kind === "eiderdowager",
    )
    switch (piece.state) {
      case "wraps":
        if (her && isTangled(her)) {
          piece.x = her.x
          piece.y = her.y - her.height
          return
        }
        tell(run, piece, "thrownOff", {
          x: piece.x,
          y: piece.y + SHEET_HEIGHT / 2,
        })
        goAway(piece)
        return
      case "away":
        if (piece.steps < AWAY_STEPS) return
        setState(piece, "comes")
        Object.assign(piece, { x: piece.homeX, y: piece.homeY, turn: 0 })
        slide(piece, run)
        piece.wasX = piece.x
        piece.wasY = piece.y
        tell(run, piece, "comes")
        return
      case "comes":
        slide(piece, run)
        if (piece.steps >= COMES_STEPS) setState(piece, "")
        return
    }
    slide(piece, run)
    piece.spin = Math.max(0, piece.spin - 1)
    const hangsAt = piece.homeY + (isLoose(piece) ? SAGS : 0)
    piece.y += (hangsAt - piece.y) * SAGGING
    const box = sheetBox(piece)
    if (her && isLoose(piece) && takesAWay(her) && isInIt(box, boxOf(her))) {
      fallInto(her, run, "tangled")
      setState(piece, "wraps")
      return
    }
    for (const shot of run.shots) {
      if (shot.isFriendly || shot.age <= (shot.waits ?? 0)) continue
      // They only slide down it if she wants them on her springs.
      if (shot.look === "pillow" && her?.idea === "springs") continue
      if (overlaps(box, boxOf(shot))) stop(piece, run, shot)
      if (piece.state !== "") return
    }
  },
}
