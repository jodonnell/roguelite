import { cosOf, sinOf } from "@/src/sim/angles"
import { type Box, boxOf, overlaps } from "@/src/sim/body"
import { bonk, STAGGERS } from "@/src/sim/foes/tollcrabMind"
import { CELL } from "@/src/sim/grid"
import { hurtHero } from "@/src/sim/hurt"
import type { FurnitureKind, Piece } from "./piece"
import { setState, tell } from "./piece"

/** The bell of the Tollcrab, when it hangs there by itself. */
const HOUSE_WIDTH = 136
const HOUSE_HEIGHT = 150
/** Where its rope is tied, and how low its brim hangs over the floor. */
export const HOUSE_HOOK = CELL
const OVER_FLOOR = 34
const RISE_STEPS = 70
const STIFFNESS = 0.0018
const DAMPING = 0.9965
/** How fast a blow has it swing. */
const BLOW_SPIN = 0.029
/** It has to have swung for so long, or it has no weight behind it. */
const SWUNG_STEPS = 16
/** With less than this left it only hangs there. */
const LEAST_SWING = 0.13
/** Nobody holds it aside for longer. */
const DRAWN_STEPS = 90
const DAMAGE = 12
/** It wears off a little each time that it has hit the hero. */
const HURTS_FROM = 0.004

const longOf = ({ homeY }: Piece) => homeY - OVER_FLOOR - HOUSE_HOOK

/** Where it hits and is hit: its middle is where its rope ends, but for half of it. */
const houseBox = ({ x, y }: Piece): Box => ({
  left: x - HOUSE_WIDTH / 2,
  right: x + HOUSE_WIDTH / 2,
  top: y - HOUSE_HEIGHT,
  bottom: y,
})

const isLoose = ({ state }: Piece) => state === "swings" || state === "sent"

/** How far it would still swing, in radians. */
const swingOf = ({ turn, spin }: Piece) =>
  Math.hypot(turn, spin / Math.sqrt(STIFFNESS))

/**
 * The bell that the Tollcrab has lost. It hangs from a rope in the middle of the room.
 * The crab lets it swing at the hero, and a blow sends it at the crab, whenever that is.
 */
export const ownHouse: FurnitureKind = {
  boxes: (piece) => (piece.state === "rises" ? [] : [houseBox(piece)]),
  struck(piece, run, direction) {
    const at = { x: piece.x, y: piece.y - HOUSE_HEIGHT / 2 }
    piece.spin = -direction * BLOW_SPIN
    setState(piece, "sent")
    tell(run, piece, "sent", at)
  },
  step(piece, run) {
    const { state, steps, homeX } = piece
    const long = longOf(piece)
    if (state === "rises") {
      const part = Math.min(1, 1 / Math.max(1, RISE_STEPS - steps))
      piece.x += (homeX - piece.x) * part
      piece.y += (HOUSE_HOOK + long - piece.y) * part
      if (steps >= RISE_STEPS) setState(piece, "hangs")
      return
    }
    if (state === "drawn" && steps > DRAWN_STEPS) setState(piece, "swings")
    if (state !== "drawn") {
      piece.spin = (piece.spin - piece.turn * STIFFNESS) * DAMPING
      piece.turn += piece.spin
    }
    if (isLoose(piece) && swingOf(piece) < LEAST_SWING) setState(piece, "hangs")
    piece.x = homeX - sinOf(piece.turn) * long
    piece.y = HOUSE_HOOK + cosOf(piece.turn) * long
    const box = houseBox(piece)
    if (piece.state === "sent") {
      const { foes } = run.rooms[run.at]
      const crab = foes.find(
        (foe) => foe.kind === "tollcrab" && overlaps(box, boxOf(foe)),
      )
      if (!crab || crab.safeSteps > 0 || piece.steps < SWUNG_STEPS) return
      // It swings over one that already lies there.
      if (crab.mood === "rest" && STAGGERS.includes(crab.attack)) return
      bonk(run, crab, "house")
      piece.spin *= -0.3
      setState(piece, "hangs")
    } else if (piece.state === "swings" && Math.abs(piece.spin) > HURTS_FROM) {
      if (overlaps(box, boxOf(run.hero)))
        hurtHero(run, DAMAGE, piece.x, { piece: piece.kind })
    }
  },
}
